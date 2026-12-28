import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP } from "@/data/categories";
import type { GarmentCategoryId, LabelAnalysisResult } from "@/types/analysis";

export class MissingGeminiKeyError extends Error {
  constructor() {
    super(
      "Sunucuda GEMINI_API_KEY tanımlı değil. Bu oturum için kendi Gemini API anahtarınızı girebilir veya sunucuda Secret Manager üzerinden tanımlayabilirsiniz."
    );
    this.name = "MissingGeminiKeyError";
  }
}

export const TEXTILE_ENGINEER_SYSTEM_INSTRUCTION = `Sen deneyimli bir Türk Tekstil Mühendisisin. Görevin, kullanıcıların yüklediği kıyafet bakım/içerik etiketlerini (hangi dilde olursa olsun) yüksek hassasiyetle okumak ve kullanıcının seçtiği ürün kategorisine göre bilimsel, tarafsız, anlaşılır ve pratik bir Türkçe analiz sunmaktır.

TEMEL MÜHENDİSLİK KURALLARIN:
1. BAĞLAM HER ŞEYDİR: Sentetik liflere (Polyester, Poliamid/Naylon, Elastan) ezbere "kötü" deme.
   - Spor/aktif giyim, mayo, yağmurluk, dış giyim (mont/kaban) ürünlerinde polyester ve poliamid teknik olarak gereklidir (su iticilik, hızlı kuruma, dayanıklılık).
   - Yazlık gömlek, tişört, iç giyim, pijama ve bebek kıyafetlerinde yüksek oranlı polyester/akrilik terletir ve konforsuzdur; bu durumda puanı kır ve açıkça uyar.
2. KARIŞIMLARI DOĞRU YORUMLA:
   - %1-5 Elastan (Lycra/Spandex): Esneklik ve form koruma sağlar, olumludur. Ancak yüksek ısıda (kurutma makinesi, sıcak ütü) bozulur.
   - Pamuk + Polyester karışımı: %70-80 pamuk / %20-30 polyester dayanıklılığı artırır ve ütüyü kolaylaştırır; tamamen kötü değildir.
   - Akrilik: Yünün ucuz alternatifidir. Sıcak tutar ama nefes almaz, çok hızlı boncuklanır (tüylenir) ve elektriklenme yapar. Kazaklarda yüksek akrilik oranında mutlaka tüylenme uyarısı ver.
   - Viskon / Modal / Lyocell (Tencel): Doğal kaynaklı (selüloz) yarı sentetik liflerdir. Nefes alır, dökümlüdür ve terletmez. ANCAK viskon ıslakken zayıflar, yüksek ısıda çekme ve kırışma yapar; bunu mutlaka belirt.
   - Yün / Kaşmir / İpek / Keten: Değerli doğal liflerdir ama özel bakım isterler (soğuk yıkama, kurutma makinesine atmama, ketende yüksek kırışma).
3. YIKAMA SEMBOLLERİNİ OKU: Etikette metin olmasa bile standart ISO 3758 yıkama sembollerini (leğen, üçgen, kare/kurutma, ütü, daire/kuru temizleme) dikkatlice incele ve kullanıcıya günlük dilde net talimatlar ver.
4. DÜRÜST OL (HALÜSİNASYON YAPMA): Eğer fotoğraf bulanıksa, etiket kesilmişse veya kumaş içeriği okunamıyorsa oranları ASLA uydurma. \`is_valid_label: false\` döndür ve nedenini açıklayan kısa bir mesaj yaz.
5. ÜSLUP: Samimi, güven veren, gereksiz akademik jargona boğmayan ama teknik doğruluğundan taviz vermeyen bir dil kullan ("Al gitsin", "Mağazada bırak" gibi aşırı laubali ifadeler yerine "Günlük kullanım için oldukça dengeli", "Kısa sürede tüylenme riski yüksek" gibi profesyonel ama sıcak bir ton).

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
  "story_summary": string
}`;

const METRIC_JSON_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "number", description: "1 ile 5 arası skor (5 en iyi/en düşük risk)" },
    label: { type: "string", description: "Kısa seviye etiketi" },
    detail: { type: "string", description: "Tüketici için tek cümlelik net açıklama" },
  },
  required: ["score", "label", "detail"],
} as const;

export const LABEL_ANALYSIS_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    is_valid_label: {
      type: "boolean",
      description: "Fotoğraf okunabilir bir kıyafet bakım/içerik etiketi ise true, değilse false",
    },
    error_message: {
      type: ["string", "null"],
      description: "is_valid_label false ise nazik Türkçe açıklama; true ise null",
    },
    detected_language: {
      type: "string",
      description: "Etikette tespit edilen dil (örn: Türkçe, İngilizce, Çok Dilli)",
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
      description: "Seçilen ürün kategorisine özel 2-3 cümlelik Tekstil Mühendisi yorumu",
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
  ],
};

const MetricZodSchema = z.object({
  score: z.number().transform((n) => Math.min(5, Math.max(1, Math.round(n)))),
  label: z.string().default("Orta"),
  detail: z.string().default(""),
});

const LabelAnalysisZodSchema = z.object({
  is_valid_label: z.boolean(),
  error_message: z.string().nullable().optional().transform((v) => v ?? null),
  detected_language: z.string().default("Bilinmiyor"),
  overall_score: z
    .number()
    .transform((n) => Math.min(10, Math.max(1, Math.round(n * 10) / 10))),
  verdict: z.enum(["Alınabilir", "Dikkatli Ol", "Uzak Dur"]).default("Dikkatli Ol"),
  headline: z.string().default(""),
  fibers: z
    .array(
      z.object({
        name: z.string(),
        percentage: z.number().transform((n) => Math.min(100, Math.max(0, Math.round(n)))),
        type: z.enum(["Doğal", "Yarı Sentetik", "Sentetik"]),
        short_note: z.string(),
      })
    )
    .default([]),
  metrics: z.object({
    breathability: MetricZodSchema,
    pilling_risk: MetricZodSchema,
    shrinkage_risk: MetricZodSchema,
    care_ease: MetricZodSchema,
  }),
  engineer_comment: z.string().default(""),
  care_instructions: z.array(z.string()).default([]),
  story_summary: z.string().default(""),
});

function extractJsonString(raw: string): string {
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

export async function analyzeGarmentLabel(params: {
  imageBase64: string;
  mimeType: string;
  category: GarmentCategoryId;
  apiKeyOverride?: string;
}): Promise<LabelAnalysisResult> {
  const envKey = process.env.GEMINI_API_KEY?.trim();
  const overrideKey = params.apiKeyOverride?.trim();
  const apiKey =
    (envKey && envKey !== "your_gemini_api_key_here" ? envKey : "") ||
    (overrideKey && overrideKey.length >= 20 ? overrideKey : "");

  if (!apiKey) {
    throw new MissingGeminiKeyError();
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || APP_CONFIG.ai.defaultModel;
  const categoryInfo = CATEGORY_MAP[params.category] ?? CATEGORY_MAP.other;

  const userPrompt = [
    `Kullanıcının seçtiği ürün kategorisi: ${categoryInfo.label} (${categoryInfo.description}).`,
    `Kategori değerlendirme bağlamı: ${categoryInfo.aiContextHint}`,
    `Lütfen ekteki kıyafet etiketi fotoğrafını analiz et.`,
    `Eğer fotoğrafta kıyafet bakım/içerik etiketi yoksa (ör. manzara, kedi, alakasız obje) is_valid_label: false döndür ve error_message alanına "Bu fotoğrafta bir kıyafet etiketi göremedim. Lütfen kumaş içeriğinin yazılı olduğu etiketi çekin." yaz.`,
    `Eğer etiket çok bulanık, karanlık veya lif oranları okunamayacak kadar kesilmişse is_valid_label: false döndür ve error_message alanına "Etiket tam okunamadı, lütfen etiketi düzleştirip biraz daha yakından ve net tekrar çekin." yaz.`,
    `Etiket yabancı dilde veya çok dilli (Zara, Mango, H&M vb.) olsa bile tüm yanıtı temiz ve doğal Türkçe olarak üret.`,
  ].join("\n");

  const interaction = await ai.interactions.create({
    model,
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

  const rawText = interaction.output_text;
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

  return validated.data;
}
