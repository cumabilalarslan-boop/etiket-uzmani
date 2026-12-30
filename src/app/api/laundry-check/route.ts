import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { APP_CONFIG } from "@/config/app.config";
import { analyzeLaundryLoad } from "@/lib/careGemini";
import { verifyFirebaseIdToken } from "@/lib/firebaseAdmin";
import { GeminiUpstreamError, MissingGeminiKeyError } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rateLimit";
import type { LaundryCheckResponse } from "@/types/care";

export const runtime = "nodejs";
export const maxDuration = 30;

const GarmentItemSchema = z.object({
  label: z.string().trim().min(1).max(80),
  color: z.string().trim().min(1).max(40),
  fabric: z.string().trim().max(80).default(""),
});

const RequestBodySchema = z
  .object({
    imageBase64: z.string().min(100).optional(),
    mimeType: z.enum(APP_CONFIG.image.acceptedMimeTypes).optional(),
    items: z.array(GarmentItemSchema).max(8).default([]),
    extraNote: z.string().trim().max(300).optional(),
  })
  .refine(
    (d) => Boolean(d.imageBase64 && d.mimeType) || d.items.length >= 2,
    {
      message:
        "Lütfen karşılaştırmak için en az 2 kıyafet ekleyin veya sepetin fotoğrafını çekin.",
    }
  );

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local-client";
}

function estimateBase64ByteLength(base64: string): number {
  const cleaned = base64.replace(/\s/g, "");
  const padding = cleaned.endsWith("==") ? 2 : cleaned.endsWith("=") ? 1 : 0;
  return Math.floor((cleaned.length * 3) / 4) - padding;
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<LaundryCheckResponse>> {
  const decoded = await verifyFirebaseIdToken(request.headers.get("authorization"));
  const clientIp = getClientIp(request);
  const rateIdentity = decoded
    ? `care:user:${decoded.uid}:${clientIp}`
    : `care:guest:${clientIp}`;

  const rateCheck = checkRateLimit(rateIdentity);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Çok fazla istek gönderdiniz. Lütfen ${rateCheck.retryAfterSeconds} saniye sonra tekrar deneyin.`,
      },
      { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Geçersiz istek formatı." },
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
          "Lütfen en az 2 kıyafet ekleyin veya sepet fotoğrafı yükleyin.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  let pureBase64: string | undefined;
  if (data.imageBase64) {
    pureBase64 = data.imageBase64.includes(",")
      ? (data.imageBase64.split(",")[1] ?? "")
      : data.imageBase64;
    const byteSize = estimateBase64ByteLength(pureBase64);
    if (byteSize <= 0 || byteSize > APP_CONFIG.image.maxUploadBytes) {
      return NextResponse.json(
        { success: false, error: "Görsel dosyası en fazla 5 MB olabilir." },
        { status: 413 }
      );
    }
  }

  try {
    const result = await analyzeLaundryLoad({
      imageBase64: pureBase64,
      mimeType: data.mimeType,
      items: data.items,
      extraNote: data.extraNote,
    });

    return NextResponse.json(
      { success: true, data: result },
      { status: 200, headers: { "X-RateLimit-Remaining": String(rateCheck.remaining) } }
    );
  } catch (err) {
    if (err instanceof MissingGeminiKeyError) {
      return NextResponse.json(
        {
          success: false,
          error: "Çamaşır asistanı şu an geçici olarak kullanılamıyor. Lütfen birazdan tekrar deneyin.",
        },
        { status: 503 }
      );
    }
    if (err instanceof GeminiUpstreamError) {
      console.warn(`[/api/laundry-check] Upstream (${err.reason}):`, err.message);
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    console.error("[/api/laundry-check] Error:", err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "Çamaşır analizi sırasında beklenmeyen bir hata oluştu.",
      },
      { status: 500 }
    );
  }
}
