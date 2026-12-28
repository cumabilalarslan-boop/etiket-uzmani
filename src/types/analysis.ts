export type GarmentCategoryId =
  | "tshirt_shirt"
  | "knitwear"
  | "pants_jeans"
  | "coat_jacket"
  | "activewear"
  | "underwear_sleepwear"
  | "baby_kids"
  | "other";

export interface GarmentCategory {
  id: GarmentCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  aiContextHint: string;
}

export type VerdictLabel = "Alınabilir" | "Dikkatli Ol" | "Uzak Dur";

export type FiberTypeTR = "Doğal" | "Yarı Sentetik" | "Sentetik";

/** Rehber veri setinde kullanılan dahili köken anahtarı */
export type FiberOrigin = "natural" | "semi_synthetic" | "synthetic";

export interface FiberItem {
  /** Türkçe lif adı (örn: Pamuk, Viskon, Polyester) */
  name: string;
  /** Yüzde oranı (0 - 100) */
  percentage: number;
  /** Lif sınıfı */
  type: FiberTypeTR;
  /** Tek cümlelik özellik */
  short_note: string;
}

export interface ConsumerMetric {
  /** 1 (en olumsuz / yüksek risk / zor) ile 5 (en olumlu / düşük risk / kolay) arası skor */
  score: number;
  /** Kısa seviye etiketi (örn: "Çok İyi", "Orta Risk", "Yüksek Risk") */
  label: string;
  /** Tüketiciye yönelik net açıklama */
  detail: string;
}

export interface LabelAnalysisMetrics {
  /** 1-5 arası (5 = çok nefes alır, terletmez) */
  breathability: ConsumerMetric;
  /** 1-5 arası (5 = tüylenme riski çok düşük / iyi) */
  pilling_risk: ConsumerMetric;
  /** 1-5 arası (5 = çekme riski çok düşük / iyi) */
  shrinkage_risk: ConsumerMetric;
  /** 1-5 arası (5 = bakımı ve ütüsü çok kolay) */
  care_ease: ConsumerMetric;
}

/**
 * Gemini API Structured Output sözleşmesiyle birebir uyumlu analiz sonucu.
 */
export interface LabelAnalysisResult {
  is_valid_label: boolean;
  error_message: string | null;
  detected_language: string;
  overall_score: number;
  verdict: VerdictLabel;
  headline: string;
  fibers: FiberItem[];
  metrics: LabelAnalysisMetrics;
  engineer_comment: string;
  care_instructions: string[];
  story_summary: string;
}

export interface AnalyzeLabelRequest {
  imageBase64: string;
  mimeType: string;
  category: GarmentCategoryId;
}

export interface AnalyzeLabelResponse {
  success: boolean;
  data?: LabelAnalysisResult;
  error?: string;
  /** Yalnızca geçerli bir etiket analiz edildiğinde true döner */
  shouldDeductCredit: boolean;
}
