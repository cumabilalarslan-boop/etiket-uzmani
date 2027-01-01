import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP } from "@/data/categories";
import { SENSITIVITY_MAP } from "@/data/sensitivities";
import type {
  GarmentCategoryId,
  LabelAnalysisResult,
  UserSensitivityId,
} from "@/types/analysis";

export class MissingGeminiKeyError extends Error {
  constructor() {
    super(
      "Sunucuda GEMINI_API_KEY tanımlı değil. Lütfen sunucu ortam değişkenlerini kontrol edin."
    );
    this.name = "MissingGeminiKeyError";
  }
}

export type GeminiErrorReason =
  | "spend_cap"
  | "rate_limit"
  | "timeout"
  | "auth"
  | "upstream";

export class GeminiUpstreamError extends Error {
  public readonly statusCode: number;
  public readonly reason: GeminiErrorReason;
  public readonly diagnostic?: string;

  constructor(
    message: string,
    statusCode: number,
    reason: GeminiErrorReason,
    diagnostic?: string
  ) {
    super(message);
    this.name = "GeminiUpstreamError";
    this.statusCode = statusCode;
    this.reason = reason;
    this.diagnostic = diagnostic;
  }
}

const GEMINI_REQUEST_OPTIONS = {
  // SDK'nın 429 Retry-After: 30s beklemesine girip Vercel 30s timeout'una (504) düşmesini engeller
  retries: { strategy: "none" as const },
  maxRetries: 0,
  timeout_ms: 24_000,
};

function sanitizeDiagnostic(model: string, status: number, raw: string): string {
  const cleaned = raw
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED]")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
  return `model=${model};status=${status};msg=${cleaned}`;
}

function mapGeminiError(err: unknown, model = "unknown"): never {
  if (err instanceof MissingGeminiKeyError || err instanceof GeminiUpstreamError) {
    throw err;
  }

  const errObj =
    typeof err === "object" && err !== null
      ? (err as {
          name?: unknown;
          status?: unknown;
          statusCode?: unknown;
          message?: unknown;
          body?: unknown;
        })
      : null;

  const status = Number(errObj?.status ?? errObj?.statusCode ?? 0);
  const combinedRaw = `${String(errObj?.message ?? "")} ${String(errObj?.body ?? "")}`;
  const rawMessage = combinedRaw.toLowerCase();
  const errName = String(errObj?.name ?? "").toLowerCase();
  const diag = sanitizeDiagnostic(model, status, combinedRaw);

  if (
    rawMessage.includes("spending cap") ||
    rawMessage.includes("spend cap") ||
    status === 402
  ) {
    throw new GeminiUpstreamError(
      "Yapay zekâ servisinin aylık harcama limiti doldu. Lütfen kısa süre sonra tekrar deneyin.",
      503,
      "spend_cap",
      diag
    );
  }

  if (
    status === 429 ||
    errName.includes("ratelimit") ||
    rawMessage.includes("too_many_requests") ||
    rawMessage.includes("resource_exhausted") ||
    rawMessage.includes("quota")
  ) {
    throw new GeminiUpstreamError(
      "Analiz servisi şu an yoğun veya günlük ücretsiz kota sınırına ulaştı. Lütfen kısa süre sonra tekrar deneyin.",
      429,
      "rate_limit",
      diag
    );
  }

  if (
    errName.includes("timeout") ||
    errName.includes("abort") ||
    rawMessage.includes("timed out") ||
    rawMessage.includes("timeout") ||
    rawMessage.includes("aborted")
  ) {
    throw new GeminiUpstreamError(
      "Analiz yanıtı beklenenden uzun sürdü. Lütfen tekrar deneyin.",
      504,
      "timeout",
      diag
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    rawMessage.includes("api_key_invalid") ||
    rawMessage.includes("api key not valid")
  ) {
    throw new GeminiUpstreamError(
      "Yapay zekâ bağlantı anahtarı doğrulanamadı. Lütfen daha sonra tekrar deneyin.",
      503,
      "auth",
      diag
    );
  }

  throw new GeminiUpstreamError(
    "Analiz sırasında beklenmeyen bir sunucu hatası oluştu.",
    status >= 400 && status < 600 ? status : 500,
    "upstream",
    diag
  );
}

export const TEXTILE_ENGINEER_SYSTEM_INSTRUCTION = `Sen deneyimli bir Türk Tekstil Mühendisisin. Görevin, kullanıcıların yüklediği kıyafet bakım/içerik etiketlerini veya e-ticaret ürün kumaş bilgilerini (hangi dilde olursa olsun) yüksek hassasiyetle okumak ve kullanıcının seçtiği ürün kategorisine göre bilimsel, tarafsız, anlaşılır ve pratik bir Türkçe analiz sunmaktır.

TEMEL MÜHENDİSLİK KURALLARIN:
1. BAĞLAM HER ŞEYDİR: Sentetik liflere (Polyester, Poliamid/Naylon, Elastan) ezbere "kötü" deme.
   - Spor/aktif giyim, mayo, yağmurluk, dış giyim (mont/kaban) ürünlerinde polyester ve poliamid teknik olarak gereklidir (su iticilik, hızlı kuruma, dayanıklılık).
   - Yazlık gömlek, tişört, iç giyim, pijama ve bebek kıyafetlerinde yüksek oranlı polyester/akrilik terletir ve konforsuzdur; bu durumda puanı kır ve açıkça uyar.
2. KARIŞIMLARI VE JENERİK LİF ADLARINI DOĞRU YORUMLA:
   - JENERİK AD KURALI (ÇOK ÖNEMLİ): Ticari marka isimlerini lif adı olarak kullanma. Etikette "Lycra/Likra" veya "Spandex" yazıyorsa çıktıda mutlaka jenerik adı olan **"Elastan"** kullan; "Tencel" yazıyorsa mutlaka **"Modal"** (veya etikette açıkça Lyocell belirtilmişse **"Lyocell"**) olarak yaz.
   - %1-5 Elastan: Esneklik ve form koruma sağlar, olumludur. Ancak yüksek ısıda (kurutma makinesi, sıcak ütü) ve yumuşatıcıyla bozulur.
   - Pamuk / Organik Pamuk + Polyester karışımı: %70-80 pamuk / %20-30 polyester dayanıklılığı artırır ve ütüyü kolaylaştırır; tamamen kötü değildir.
   - Akrilik: Yünün ekonomik alternatifidir. Sıcak tutar ama nefes almaz, çok hızlı boncuklanır (tüylenir) ve elektriklenme yapar. Kazaklarda yüksek akrilik oranında mutlaka tüylenme uyarısı ver.
   - Rejenere Selüloz Lifleri (Viskon / Modal / Lyocell / Kupro / Bambu Viskon / Asetat): Doğal selüloz kaynaklı yarı sentetik liflerdir. Nefes alır, dökümlüdür ve terletmez. Viskon ıslakken zayıflar, yüksek ısıda çekme ve kırışma yapar; Modal ve Lyocell viskona göre yaş mukavemeti yüksek ve daha dayanıklıdır; Kupro ipeksi ve nefes alan üst düzey astar/elbise lifidir; Asetat/Triasetat parlaktır ama yüksek ütü ısısına duyarlıdır.
   - Doğal Hayvansal ve Bitkisel Lifler (Yün, Merinos, Kaşmir, Alpaka, Moher, Angora, İpek, Keten, Kenevir, Rami): Değerli doğal liflerdir ama özel bakım isterler (soğuk yıkama, kurutma makinesine atmama; keten/kenevir/ramide doğal kırışma; kaşmir ve angorada sürtünmeye bağlı tüylenme; moherde hassas ciltte batma ihtimali).
   - Teknik Sentetikler ve Kaplamalar (Poliamid/Naylon, Geri Dönüştürülmüş Polyester, Poliüretan/PU suni deri, Polipropilen): Poliamid aşınma direnci katar; Poliüretan (PU) su/rüzgâr keser ama nefes almaz ve yüksek ısıda soyulur; Polipropilen termal spor içliklerinde nem transferi sağlar ama kesinlikle ütülenmez.
3. YIKAMA SEMBOLLERİNİ VE MAKİNE AYARINI OKU: Etikette metin olmasa bile standart ISO 3758 yıkama sembollerini (leğen, üçgen, kare/kurutma, ütü, daire/kuru temizleme) dikkatlice incele ve kullanıcıya günlük dilde net talimatlar + \`machine_setting\` (program, sıcaklık, devir, kurutma) önerisi ver.
4. DÜRÜST OL (HALÜSİNASYON YAPMA): Eğer fotoğraf bulanıksa, etiket kesilmişse veya kumaş içeriği okunamıyorsa oranları ASLA uydurma. \`is_valid_label: false\` döndür ve nedenini açıklayan kısa bir mesaj yaz.
5. ÜSLUP: Samimi, güven veren, gereksiz akademik jargona boğmayan ama teknik doğruluğundan taviz vermeyen bir dil kullan ("Al gitsin", "Mağazada bırak" gibi aşırı laubali ifadeler yerine "Günlük kullanım için oldukça dengeli", "Kısa sürede tüylenme riski yüksek" gibi profesyonel ama sıcak bir ton).
6. FİYAT VE KİŞİSEL HASSASİYETLER:
   - Kullanıcı ürün fiyatı (TL) verdiyse Türkiye piyasası koşullarında bu kumaş karışımının ve kategorinin o fiyatı hak edip etmediğini dürüstçe değerlendirip \`price_evaluation\` alanını doldur ("Fırsat", "Makul" veya "Pahalı" + somut, kısa açıklama). Fiyat verilmediyse \`price_evaluation: null\` döndür.
   - Kullanıcı kişisel hassasiyetler (Hassas Cilt, Çok Terlerim, Ütü Sevmem, Bebek/Çocuk İçin) belirttiyse puanı ve \`engineer_comment\` yorumunu doğrudan bu tercihlere göre kişiselleştir.

SADECE aşağıdaki JSON formatında yanıt ver, başına veya sonuna başka hiçbir metin ekleme:
{
  "is_valid_label": boolean,
  "error_message": string | null,
  "detected_language": string,
  "overall_score": number,
  "verdict": "Alınabilir" | "Dikkatli Ol" | "Uzak Dur",
  "headline": string,
  "fibers": [
    {
      "name": string,
      "percentage": number,
      "type": "Doğal" | "Yarı Sentetik" | "Sentetik",
      "short_note": string
    }
  ],
  "metrics": {
    "breathability": { "score": number, "label": string, "detail": string },
    "pilling_risk": { "score": number, "label": string, "detail": string },
    "shrinkage_risk": { "score": number, "label": string, "detail": string },
    "care_ease": { "score": number, "label": string, "detail": string }
  },
  "engineer_comment": string,
  "care_instructions": string[],
  "story_summary": string,
  "machine_setting": {
    "program": string,
    "temperature": string,
    "spin": string,
    "drying": string
  } | null,
  "price_evaluation": {
    "price_tl": number,
    "verdict": "Fırsat" | "Makul" | "Pahalı",
    "summary": string
  } | null
}`;

const METRIC_JSON_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "number", description: "1 ile 5 arası skor (5 en iyi/en düşük risk)" },
    label: { type: "string", description: "Kısa seviye etiketi (max 3-4 kelime)" },
    detail: { type: "string", description: "Tüketici için tek cümlelik net açıklama" },
  },
  required: ["score", "label", "detail"],
} as const;

export const LABEL_ANALYSIS_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    is_valid_label: {
      type: "boolean",
      description:
        "Görsel/metin okunabilir bir kıyafet kumaş içeriği taşıyorsa true, değilse false",
    },
    error_message: {
      type: ["string", "null"],
      description: "is_valid_label false ise nazik Türkçe açıklama; true ise null",
    },
    detected_language: {
      type: "string",
      description: "Tespit edilen dil (örn: Türkçe, İngilizce, Çok Dilli)",
    },
    overall_score: {
      type: "number",
      description: "1 ile 10 arası genel kalite ve kategori uygunluk puanı (örn: 7.5)",
    },
    verdict: {
      type: "string",
      enum: ["Alınabilir", "Dikkatli Ol", "Uzak Dur"],
      description: "Net karar rozeti",
    },
    headline: {
      type: "string",
      description: "Maksimum 8 kelimelik çarpıcı özet başlık",
    },
    fibers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string", description: "Türkçe lif adı" },
          percentage: { type: "number", description: "0-100 arası yüzde oranı" },
          type: {
            type: "string",
            enum: ["Doğal", "Yarı Sentetik", "Sentetik"],
          },
          short_note: { type: "string", description: "Tek cümlelik özellik açıklaması" },
        },
        required: ["name", "percentage", "type", "short_note"],
      },
    },
    metrics: {
      type: "object",
      properties: {
        breathability: METRIC_JSON_SCHEMA,
        pilling_risk: METRIC_JSON_SCHEMA,
        shrinkage_risk: METRIC_JSON_SCHEMA,
        care_ease: METRIC_JSON_SCHEMA,
      },
      required: ["breathability", "pilling_risk", "shrinkage_risk", "care_ease"],
    },
    engineer_comment: {
      type: "string",
      description:
        "Seçilen ürün kategorisine ve varsa kullanıcı hassasiyetlerine özel 2-3 cümlelik Tekstil Mühendisi yorumu",
    },
    care_instructions: {
      type: "array",
      items: { type: "string" },
      description: "Sade Türkçe yıkama ve bakım talimatı maddeleri",
    },
    story_summary: {
      type: "string",
      description: "Instagram Story kartında görünecek tek cümlelik akılda kalıcı özet",
    },
    machine_setting: {
      type: ["object", "null"],
      description: "Önerilen çamaşır makinesi ayarı (is_valid_label true ise mutlaka doldur)",
      properties: {
        program: {
          type: "string",
          description: "Kısa program adı (örn: Hassas / Sentetik, Pamuklu, Yünlü, Elde Yıkama)",
        },
        temperature: {
          type: "string",
          description: "Sıcaklık (örn: 30°C, 40°C, Soğuk)",
        },
        spin: {
          type: "string",
          description: "Sıkma devri (örn: 600 Devir, 800 Devir, Sıkma Yok)",
        },
        drying: {
          type: "string",
          description: "Kurutma önerisi (örn: Sererek Kurut, Makineye Atma, Asarak Kurut)",
        },
      },
      required: ["program", "temperature", "spin", "drying"],
    },
    price_evaluation: {
      type: ["object", "null"],
      description:
        "Kullanıcı ürün fiyatı (TL) verdiyse doldur; fiyat verilmediyse kesinlikle null döndür",
      properties: {
        price_tl: { type: "number", description: "Değerlendirilen fiyat (TL)" },
        verdict: {
          type: "string",
          enum: ["Fırsat", "Makul", "Pahalı"],
          description: "Fiyat / performans kararı",
        },
        summary: {
          type: "string",
          description: "Fiyatın bu kumaş içeriğine değip değmediğini açıklayan 1-2 net cümle",
        },
      },
      required: ["price_tl", "verdict", "summary"],
    },
  },
  required: [
    "is_valid_label",
    "error_message",
    "detected_language",
    "overall_score",
    "verdict",
    "headline",
    "fibers",
    "metrics",
    "engineer_comment",
    "care_instructions",
    "story_summary",
    "machine_setting",
    "price_evaluation",
  ],
};

const MetricZodSchema = z.object({
  score: z.number().transform((n) => Math.min(5, Math.max(1, Math.round(n)))),
  label: z.string().default("Orta").transform((s) => s.slice(0, 60)),
  detail: z.string().default("").transform((s) => s.slice(0, 400)),
});

const MachineSettingZodSchema = z
  .object({
    program: z.string().min(1).transform((s) => s.slice(0, 50)),
    temperature: z.string().min(1).transform((s) => s.slice(0, 30)),
    spin: z.string().min(1).transform((s) => s.slice(0, 30)),
    drying: z.string().min(1).transform((s) => s.slice(0, 50)),
  })
  .nullable()
  .optional()
  .transform((v) => v ?? null);

const PriceEvaluationZodSchema = z
  .object({
    price_tl: z.number().transform((n) => Math.max(0, Math.round(n))),
    verdict: z.enum(["Fırsat", "Makul", "Pahalı"]),
    summary: z.string().default("").transform((s) => s.slice(0, 350)),
  })
  .nullable()
  .optional()
  .transform((v) => v ?? null);

const LabelAnalysisZodSchema = z.object({
  is_valid_label: z.boolean(),
  error_message: z.string().nullable().optional().transform((v) => v ?? null),
  detected_language: z
    .string()
    .default("Bilinmiyor")
    .transform((s) => s.slice(0, 60)),
  overall_score: z
    .number()
    .transform((n) => Math.min(10, Math.max(1, Math.round(n * 10) / 10))),
  verdict: z.enum(["Alınabilir", "Dikkatli Ol", "Uzak Dur"]).default("Dikkatli Ol"),
  headline: z.string().default("").transform((s) => s.slice(0, 200)),
  fibers: z
    .array(
      z.object({
        name: z.string(),
        percentage: z.number().transform((n) => Math.min(100, Math.max(0, Math.round(n)))),
        type: z.enum(["Doğal", "Yarı Sentetik", "Sentetik"]),
        short_note: z.string(),
      })
    )
    .default([])
    .transform((arr) => arr.slice(0, 15)),
  metrics: z.object({
    breathability: MetricZodSchema,
    pilling_risk: MetricZodSchema,
    shrinkage_risk: MetricZodSchema,
    care_ease: MetricZodSchema,
  }),
  engineer_comment: z.string().default("").transform((s) => s.slice(0, 2000)),
  care_instructions: z
    .array(z.string())
    .default([])
    .transform((arr) => arr.slice(0, 20)),
  story_summary: z.string().default("").transform((s) => s.slice(0, 400)),
  machine_setting: MachineSettingZodSchema,
  price_evaluation: PriceEvaluationZodSchema,
});

export function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) return trimmed;
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export function getGeminiClient(apiKeyOverride?: string): { ai: GoogleGenAI; model: string } {
  const envKey = process.env.GEMINI_API_KEY?.trim();
  const overrideKey = apiKeyOverride?.trim();
  const apiKey =
    (envKey && envKey !== "your_gemini_api_key_here" ? envKey : "") ||
    (overrideKey && overrideKey.length >= 20 ? overrideKey : "");

  if (!apiKey) {
    throw new MissingGeminiKeyError();
  }

  return {
    ai: new GoogleGenAI({ apiKey }),
    model: process.env.GEMINI_MODEL || APP_CONFIG.ai.defaultModel,
  };
}

function buildContextLines(params: {
  category: GarmentCategoryId;
  priceTl?: number;
  sensitivities?: UserSensitivityId[];
}): string[] {
  const categoryInfo = CATEGORY_MAP[params.category] ?? CATEGORY_MAP.other;
  const lines: string[] = [
    `Kullanıcının seçtiği ürün kategorisi: ${categoryInfo.label} (${categoryInfo.description}).`,
    `Kategori değerlendirme bağlamı: ${categoryInfo.aiContextHint}`,
  ];

  if (typeof params.priceTl === "number" && params.priceTl > 0) {
    const formattedPrice = Math.round(params.priceTl).toLocaleString("tr-TR");
    lines.push(
      `Kullanıcının belirttiği ürün fiyatı: ${formattedPrice} TL (${Math.round(params.priceTl)}). Lütfen \`price_evaluation\` alanını mutlaka doldur (price_tl: ${Math.round(params.priceTl)}, verdict: "Fırsat" | "Makul" | "Pahalı", summary: bu kumaş kalitesi ve kategori için Türkiye piyasasında bu fiyatın mantıklı olup olmadığını anlatan 1-2 somut cümle).`
    );
  } else {
    lines.push(
      `Kullanıcı ürün fiyatı girmedi; bu nedenle \`price_evaluation\` alanını kesinlikle null döndür.`
    );
  }

  if (params.sensitivities && params.sensitivities.length > 0) {
    const hints = params.sensitivities
      .map((id) => SENSITIVITY_MAP[id])
      .filter(Boolean)
      .map((opt) => `- ${opt.label}: ${opt.aiPromptHint}`);
    if (hints.length > 0) {
      lines.push(
        `Kullanıcının kişisel cilt ve kullanım hassasiyet profili (puanı ve yorumunu mutlaka buna göre kişiselleştir):\n${hints.join("\n")}`
      );
    }
  }

  lines.push(
    `\`machine_setting\` alanında bu ürün için en güvenli çamaşır makinesi ayarını (program, temperature, spin, drying) kısa ve net etiketlerle ver.`
  );

  return lines;
}

function parseAndValidateResult(
  rawText: string | undefined,
  priceTl?: number
): LabelAnalysisResult {
  if (!rawText) {
    throw new Error("Yapay zekâ servisinden boş yanıt döndü. Lütfen tekrar deneyin.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractJsonString(rawText));
  } catch {
    throw new Error("Analiz yanıtı çözümlenemedi. Lütfen tekrar deneyin.");
  }

  const validated = LabelAnalysisZodSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new Error("Analiz verisi beklenen şemaya uymadı. Lütfen tekrar deneyin.");
  }

  const data: LabelAnalysisResult = { ...validated.data };
  // Fiyat girilmediyse price_evaluation kesinlikle null kalsın
  if (!priceTl || priceTl <= 0) {
    data.price_evaluation = null;
  } else if (data.price_evaluation) {
    data.price_evaluation = {
      ...data.price_evaluation,
      price_tl: Math.round(priceTl),
    };
  }

  return data;
}

export type LabelInteractionPayload = {
  system_instruction: string;
  store: false;
  input: Array<
    | { type: "text"; text: string }
    | { type: "image"; data: string; mime_type: string }
  >;
  generation_config: {
    temperature: number;
  };
  response_format: {
    type: "text";
    mime_type: "application/json";
    schema: Record<string, unknown>;
  };
};

export async function createInteractionWithFallback(
  ai: GoogleGenAI,
  primaryModel: string,
  payload: LabelInteractionPayload
) {
  const candidates = [
    primaryModel,
    APP_CONFIG.ai.fallbackModel,
    "gemini-3.1-flash-lite",
    "gemini-4-hydrogen",
  ].filter(Boolean);
  const modelsToTry = Array.from(new Set(candidates));

  const backupKey = process.env.GEMINI_API_KEY_BACKUP?.trim();
  const clients: GoogleGenAI[] = [ai];
  if (
    backupKey &&
    backupKey.length >= 20 &&
    backupKey !== process.env.GEMINI_API_KEY?.trim()
  ) {
    clients.push(new GoogleGenAI({ apiKey: backupKey }));
  }

  let lastError: unknown;
  for (let c = 0; c < clients.length; c++) {
    const activeClient = clients[c]!;
    for (let i = 0; i < modelsToTry.length; i++) {
      const model = modelsToTry[i]!;
      try {
        return await activeClient.interactions.create(
          {
            model,
            ...payload,
          },
          GEMINI_REQUEST_OPTIONS
        );
      } catch (err) {
        try {
          mapGeminiError(err, model);
        } catch (mapped) {
          lastError = mapped;
          const isRetryableReason =
            mapped instanceof GeminiUpstreamError &&
            (mapped.reason === "rate_limit" ||
              mapped.reason === "spend_cap" ||
              mapped.reason === "upstream");

          if (isRetryableReason && i < modelsToTry.length - 1) {
            console.warn(
              `[gemini] Key#${c + 1} model "${model}" failed (${mapped.reason}); falling back to "${modelsToTry[i + 1]}".`
            );
            continue;
          }

          if (isRetryableReason && c < clients.length - 1) {
            console.warn(
              `[gemini] Key#${c + 1} exhausted (${mapped.reason}); failing over to backup API key.`
            );
            break;
          }

          throw mapped;
        }
      }
    }
  }

  throw lastError;
}

export async function analyzeGarmentLabel(params: {
  imageBase64: string;
  mimeType: string;
  category: GarmentCategoryId;
  priceTl?: number;
  sensitivities?: UserSensitivityId[];
  apiKeyOverride?: string;
}): Promise<LabelAnalysisResult> {
  const { ai, model } = getGeminiClient(params.apiKeyOverride);

  const userPrompt = [
    ...buildContextLines({
      category: params.category,
      priceTl: params.priceTl,
      sensitivities: params.sensitivities,
    }),
    `Lütfen ekteki kıyafet etiketi fotoğrafını analiz et.`,
    `Eğer fotoğrafta kıyafet bakım/içerik etiketi yoksa (ör. manzara, kedi, alakasız obje) is_valid_label: false döndür ve error_message alanına "Bu fotoğrafta bir kıyafet etiketi göremedim. Lütfen kumaş içeriğinin yazılı olduğu etiketi çekin." yaz.`,
    `Eğer etiket çok bulanık, karanlık veya lif oranları okunamayacak kadar kesilmişse is_valid_label: false döndür ve error_message alanına "Etiket tam okunamadı, lütfen etiketi düzleştirip biraz daha yakından ve net tekrar çekin." yaz.`,
    `Etiket yabancı dilde veya çok dilli (Zara, Mango, H&M vb.) olsa bile tüm yanıtı temiz ve doğal Türkçe olarak üret.`,
  ].join("\n");

  const interaction = await createInteractionWithFallback(ai, model, {
    system_instruction: TEXTILE_ENGINEER_SYSTEM_INSTRUCTION,
    store: false,
    input: [
      { type: "text", text: userPrompt },
      {
        type: "image",
        data: params.imageBase64,
        mime_type: params.mimeType,
      },
    ],
    generation_config: {
      temperature: 0.2,
    },
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: LABEL_ANALYSIS_JSON_SCHEMA,
    },
  });

  return parseAndValidateResult(
    "output_text" in interaction ? interaction.output_text : undefined,
    params.priceTl
  );
}

export async function analyzeGarmentText(params: {
  productText: string;
  productTitle?: string;
  sourceUrl?: string;
  category: GarmentCategoryId;
  priceTl?: number;
  sensitivities?: UserSensitivityId[];
}): Promise<LabelAnalysisResult> {
  const { ai, model } = getGeminiClient();

  const userPrompt = [
    ...buildContextLines({
      category: params.category,
      priceTl: params.priceTl,
      sensitivities: params.sensitivities,
    }),
    params.productTitle ? `Ürün Başlığı: ${params.productTitle}` : "",
    params.sourceUrl ? `Kaynak Mağaza Linki: ${params.sourceUrl}` : "",
    `Aşağıdaki e-ticaret ürün sayfası / yapıştırılmış kumaş bilgisini bir Tekstil Mühendisi olarak analiz et:`,
    `---`,
    params.productText.slice(0, 6000),
    `---`,
    `Eğer metinde hiçbir kumaş/lif bilgisi (ör. pamuk, polyester, viskon, keten, yün, akrilik, elastan vb.) bulunmuyorsa oranları ASLA uydurma; is_valid_label: false döndür ve error_message alanına "Bu ürün metninde kumaş içeriği bilgisi bulunamadı. Ürün sayfasındaki 'Materyal / Kumaş İçeriği' bölümünü kopyalayıp yapıştırabilirsin." yaz.`,
    `Eğer lif isimleri var ama yüzdeler yazmıyorsa (ör. "Pamuklu dokuma") mümkün olan en dürüst tek lif veya tahmini dağılımı verme; net olarak hangi lifin baskın olduğunu belirtip varsa oranları kullan. Metin yabancı dilde olsa bile tüm yanıtı temiz Türkçe üret.`,
  ]
    .filter(Boolean)
    .join("\n");

  const interaction = await createInteractionWithFallback(ai, model, {
    system_instruction: TEXTILE_ENGINEER_SYSTEM_INSTRUCTION,
    store: false,
    input: [{ type: "text", text: userPrompt }],
    generation_config: {
      temperature: 0.2,
    },
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: LABEL_ANALYSIS_JSON_SCHEMA,
    },
  });

  const result = parseAndValidateResult(
    "output_text" in interaction ? interaction.output_text : undefined,
    params.priceTl
  );
  if (params.productTitle) {
    result.source_product_title = params.productTitle.slice(0, 120);
  }
  return result;
}
