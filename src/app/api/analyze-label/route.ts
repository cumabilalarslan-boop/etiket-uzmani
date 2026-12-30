import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP } from "@/data/categories";
import { VALID_SENSITIVITY_IDS } from "@/data/sensitivities";
import { verifyFirebaseIdToken } from "@/lib/firebaseAdmin";
import {
  analyzeGarmentLabel,
  GeminiUpstreamError,
  MissingGeminiKeyError,
} from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rateLimit";
import type { AnalyzeLabelResponse, GarmentCategoryId } from "@/types/analysis";

export const runtime = "nodejs";
export const maxDuration = 30;

const VALID_CATEGORY_IDS = Object.keys(CATEGORY_MAP) as [
  GarmentCategoryId,
  ...GarmentCategoryId[],
];

const RequestBodySchema = z.object({
  imageBase64: z.string().min(100, "Geçerli bir görsel verisi gönderilmedi."),
  mimeType: z.enum(APP_CONFIG.image.acceptedMimeTypes),
  category: z.enum(VALID_CATEGORY_IDS),
  priceTl: z.number().finite().positive().max(10_000_000).optional(),
  sensitivities: z.array(z.enum(VALID_SENSITIVITY_IDS)).max(4).optional(),
});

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

function estimateBase64ByteLength(base64: string): number {
  const cleaned = base64.replace(/\s/g, "");
  const padding = cleaned.endsWith("==") ? 2 : cleaned.endsWith("=") ? 1 : 0;
  return Math.floor((cleaned.length * 3) / 4) - padding;
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<AnalyzeLabelResponse>> {
  // 1. İsteğe bağlı Firebase Auth ID Token doğrulaması (ilk 3 misafir taraması üyeliksiz desteklenir)
  const decoded = await verifyFirebaseIdToken(request.headers.get("authorization"));

  // 2. Kullanıcı veya IP bazlı Rate Limit kontrolü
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

  // 3. Ham gövde boyutu üst sınırı (max 5MB görsel + base64 payı)
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    const maxJsonBytes = Math.ceil(APP_CONFIG.image.maxUploadBytes * 1.45);
    if (!Number.isNaN(contentLength) && contentLength > maxJsonBytes) {
      return NextResponse.json(
        {
          success: false,
          error: "Görsel boyutu 5 MB sınırını aşıyor. Lütfen daha küçük bir fotoğraf yükleyin.",
          shouldDeductCredit: false,
        },
        { status: 413 }
      );
    }
  }

  // 4. JSON parse & şema doğrulama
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
        error: "Lütfen geçerli bir görsel (JPEG, PNG veya WebP) ve ürün kategorisi seçin.",
        shouldDeductCredit: false,
      },
      { status: 400 }
    );
  }

  const { imageBase64, mimeType, category, priceTl, sensitivities } = parsed.data;
  const pureBase64 = imageBase64.includes(",")
    ? (imageBase64.split(",")[1] ?? "")
    : imageBase64;

  // 5. Decode edilmiş dosya boyutu kontrolü (max 5MB)
  const byteSize = estimateBase64ByteLength(pureBase64);
  if (byteSize <= 0 || byteSize > APP_CONFIG.image.maxUploadBytes) {
    return NextResponse.json(
      {
        success: false,
        error: "Görsel dosyası en fazla 5 MB olabilir.",
        shouldDeductCredit: false,
      },
      { status: 413 }
    );
  }

  // 6. Sunucu tarafı Gemini çağrısı
  try {
    const analysis = await analyzeGarmentLabel({
      imageBase64: pureBase64,
      mimeType,
      category,
      priceTl,
      sensitivities,
    });

    return NextResponse.json(
      {
        success: true,
        data: analysis,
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
            "Analiz servisi şu an bakım aşamasında. Sunucu yapay zekâ bağlantısı tamamlandığında tüm etiketler otomatik analiz edilecektir.",
          shouldDeductCredit: false,
        },
        { status: 503 }
      );
    }

    if (err instanceof GeminiUpstreamError) {
      console.warn(`[/api/analyze-label] Upstream (${err.reason}):`, err.message);
      return NextResponse.json(
        {
          success: false,
          error: err.message,
          shouldDeductCredit: false,
        },
        { status: err.statusCode }
      );
    }

    const message =
      err instanceof Error
        ? err.message
        : "Analiz sırasında beklenmeyen bir sunucu hatası oluştu.";
    console.error("[/api/analyze-label] Error:", err);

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
