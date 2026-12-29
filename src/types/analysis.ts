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

export type UserSensitivityId =
  | "sensitive_skin"
  | "sweat_prone"
  | "no_iron"
  | "baby_kids";

export interface UserSensitivityOption {
  id: UserSensitivityId;
  label: string;
  shortHint: string;
  aiPromptHint: string;
}

export type VerdictLabel = "Alınabilir" | "Dikkatli Ol" | "Uzak Dur";

export type PriceVerdict = "Fırsat" | "Makul" | "Pahalı";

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

export interface MachineSetting {
  /** Örn: "Hassas / Sentetik", "Pamuklu", "Yünlü", "Elde Yıkama" */
  program: string;
  /** Örn: "30°C", "40°C", "Soğuk" */
  temperature: string;
  /** Örn: "600 Devir", "800 Devir", "Sıkma Yok" */
  spin: string;
  /** Örn: "Sererek Kurut", "Makineye Atma", "Düşük Isı Kurutma" */
  drying: string;
}

export interface PriceEvaluation {
  /** Değerlendirilen ürün fiyatı (TL) */
  price_tl: number;
  /** Fiyat / Kalite kararı */
  verdict: PriceVerdict;
  /** Fiyatı hak edip etmediğine dair kısa uzman yorumu */
  summary: string;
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
  /** Faz B: Akıllı çamaşır makinesi ayarı */
  machine_setting?: MachineSetting | null;
  /** Faz B: Fiyat girildiyse F/P değerlendirmesi */
  price_evaluation?: PriceEvaluation | null;
  /** Faz B: Online ürün linkinden analiz edildiyse ürün başlığı */
  source_product_title?: string | null;
}

export interface AnalyzeLabelRequest {
  imageBase64: string;
  mimeType: string;
  category: GarmentCategoryId;
  priceTl?: number;
  sensitivities?: UserSensitivityId[];
}

export interface AnalyzeLabelResponse {
  success: boolean;
  data?: LabelAnalysisResult;
  error?: string;
  /** Yalnızca geçerli bir etiket analiz edildiğinde true döner */
  shouldDeductCredit: boolean;
}

export interface AnalyzeUrlRequest {
  url?: string;
  pastedText?: string;
  category: GarmentCategoryId;
  priceTl?: number;
  sensitivities?: UserSensitivityId[];
}

export interface AnalyzeUrlResponse {
  success: boolean;
  data?: LabelAnalysisResult;
  extractedTitle?: string;
  extractedPriceTl?: number;
  /** Mağaza sayfası otomatik okumaya kapalıysa kullanıcıyı metin yapıştırmaya yönlendirir */
  requiresManualPaste?: boolean;
  error?: string;
  shouldDeductCredit: boolean;
}
