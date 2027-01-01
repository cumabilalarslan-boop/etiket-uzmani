import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CATEGORY_MAP } from "@/data/categories";
import { VALID_SENSITIVITY_IDS } from "@/data/sensitivities";
import { verifyFirebaseIdToken } from "@/lib/firebaseAdmin";
import {
  analyzeGarmentText,
  GeminiUpstreamError,
  MissingGeminiKeyError,
} from "@/lib/gemini";
import { extractProductFromPublicUrl } from "@/lib/productUrlExtractor";
import { checkRateLimit } from "@/lib/rateLimit";
import type { AnalyzeUrlResponse, GarmentCategoryId } from "@/types/analysis";

export const runtime = "nodejs";
export const maxDuration = 30;

const VALID_CATEGORY_IDS = Object.keys(CATEGORY_MAP) as [
  GarmentCategoryId,
  ...GarmentCategoryId[],
];

const RequestBodySchema = z
  .object({
    url: z.string().trim().max(1000).optional(),
    pastedText: z.string().trim().max(6000).optional(),
    category: z.enum(VALID_CATEGORY_IDS),
    priceTl: z.number().finite().positive().max(10_000_000).optional(),
    sensitivities: z.array(z.enum(VALID_SENSITIVITY_IDS)).max(4).optional(),
  })
  .refine(
    (data) =>
      (data.url && data.url.length >= 6) ||
      (data.pastedText && data.pastedText.length >= 5),
    {
      message: "Lütfen bir ürün linki veya kumaş içeriği metni girin.",
    }
  );

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "local-client";
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<AnalyzeUrlResponse>> {
  const decoded = await verifyFirebaseIdToken(request.headers.get("authorization"));

  const clientIp = getClientIp(request);
  const rateIdentity = decoded ? `user:${decoded.uid}:${clientIp}` : `guest:${clientIp}`;
  const rateCheck = checkRateLimit(rateIdentity);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Çok fazla analiz isteği gönderdiniz. Lütfen ${rateCheck.retryAfterSeconds} saniye sonra tekrar deneyin.`,
        shouldDeductCredit: false,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Geçersiz istek formatı.",
        shouldDeductCredit: false,
      },
      { status: 400 }
    );
  }

  const parsed = RequestBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error:
          parsed.error.issues[0]?.message ||
          "Lütfen geçerli bir ürün linki veya kumaş metni girin.",
        shouldDeductCredit: false,
      },
      { status: 400 }
    );
  }

  const { url, pastedText, category, priceTl, sensitivities } = parsed.data;

  let productText = pastedText?.trim() || "";
  let extractedTitle: string | undefined;
  let effectivePriceTl = priceTl;
  let normalizedUrl: string | undefined;

  // Eğer kullanıcı doğrudan kumaş metni yapıştırmadıysa, verilen ürün linkinden oku
  if (!productText && url) {
    const extracted = await extractProductFromPublicUrl(url);
    if (extracted.status !== "ok" || !extracted.fabricText) {
      const requiresManualPaste =
        extracted.status === "blocked" ||
        extracted.status === "no_fabric_found" ||
        extracted.status === "fetch_error";
      return NextResponse.json(
        {
          success: false,
          extractedTitle: extracted.title,
          extractedPriceTl: extracted.priceTl,
          requiresManualPaste,
          error:
            extracted.errorMessage ||
            "Bu sayfadan kumaş içeriği okunamadı. Kumaş metnini aşağıya yapıştırarak devam edebilirsin.",
          shouldDeductCredit: false,
        },
        { status: extracted.status === "invalid_url" ? 400 : 200 }
      );
    }

    productText = extracted.fabricText;
    extractedTitle = extracted.title;
    normalizedUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    if (!effectivePriceTl && extracted.priceTl) {
      effectivePriceTl = extracted.priceTl;
    }
  } else if (url && /^https?:\/\//i.test(url)) {
    normalizedUrl = url;
  }

  try {
    const analysis = await analyzeGarmentText({
      productText,
      productTitle: extractedTitle,
      sourceUrl: normalizedUrl,
      category,
      priceTl: effectivePriceTl,
      sensitivities,
    });

    return NextResponse.json(
      {
        success: true,
        data: analysis,
        extractedTitle,
        extractedPriceTl: effectivePriceTl,
        shouldDeductCredit: analysis.is_valid_label === true,
      },
      {
        status: 200,
        headers: {
          "X-RateLimit-Remaining": String(rateCheck.remaining),
        },
      }
    );
  } catch (err) {
    if (err instanceof MissingGeminiKeyError) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Analiz servisi şu an bakım aşamasında. Sunucu yapay zekâ bağlantısı tamamlandığında otomatik çalışacaktır.",
          shouldDeductCredit: false,
        },
        { status: 503 }
      );
    }

    if (err instanceof GeminiUpstreamError) {
      console.warn(
        `[/api/analyze-url] Upstream (${err.reason}):`,
        err.diagnostic || err.message
      );
      return NextResponse.json(
        {
          success: false,
          error: err.message,
          shouldDeductCredit: false,
        },
        {
          status: err.statusCode,
          headers: err.diagnostic
            ? { "X-AI-Diagnostic": err.diagnostic }
            : undefined,
        }
      );
    }

    const message =
      err instanceof Error
        ? err.message
        : "Analiz sırasında beklenmeyen bir sunucu hatası oluştu.";
    console.error("[/api/analyze-url] Error:", err);

    return NextResponse.json(
      {
        success: false,
        error: message,
        shouldDeductCredit: false,
      },
      { status: 500 }
    );
  }
}
