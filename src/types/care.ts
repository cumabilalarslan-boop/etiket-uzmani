export type StainRiskLevel =
  | "Kolay Çıkar"
  | "Dikkatli Müdahale"
  | "Hassas Kumaş — Kuru Temizleme Önerilir";

export type StainAgeOption = "fresh" | "dried";

export interface StainStep {
  step_number: number;
  title: string;
  detail: string;
  wait_time: string | null;
}

export interface StainWashAfter {
  program: string;
  temperature: string;
  spin: string;
  note: string;
}

export interface StainRescueResult {
  detected_stain: string;
  risk_level: StainRiskLevel;
  headline: string;
  first_30_seconds: string;
  never_do: string[];
  home_ingredients: string[];
  steps: StainStep[];
  wash_after: StainWashAfter;
  dry_clean_warning: string | null;
  engineer_note: string;
}

export interface StainRescueRequest {
  imageBase64?: string;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
  stainType?: string;
  fabricType?: string;
  fabricColor?: string;
  stainAge?: StainAgeOption;
  extraNote?: string;
}

export interface StainRescueResponse {
  success: boolean;
  data?: StainRescueResult;
  error?: string;
}

export type LaundryVerdict =
  | "Birlikte Yıkanabilir"
  | "Dikkatli Ol — Önlem Al"
  | "Kesinlikle Ayır!";

export type LaundryRiskType =
  | "Renk Akması"
  | "Çekme / Keçeleşme"
  | "Sürtünme / Tüylenme"
  | "Yumuşatıcı / Deterjan";

export interface LaundryRiskAlert {
  type: LaundryRiskType;
  severity: "Yüksek" | "Orta";
  message: string;
}

export interface LaundryWashGroup {
  group_name: string;
  items: string[];
  program: string;
  temperature: string;
  spin: string;
  detergent_tip: string;
  softener_allowed: boolean;
  extra_tips: string[];
}

export interface LaundryCheckResult {
  can_wash_together: boolean;
  verdict: LaundryVerdict;
  headline: string;
  why_summary: string;
  risk_alerts: LaundryRiskAlert[];
  wash_groups: LaundryWashGroup[];
  engineer_note: string;
}

export interface LaundryGarmentInput {
  id: string;
  label: string;
  color: string;
  fabric: string;
}

export interface LaundryCheckRequest {
  imageBase64?: string;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
  items: Array<{
    label: string;
    color: string;
    fabric: string;
  }>;
  extraNote?: string;
}

export interface LaundryCheckResponse {
  success: boolean;
  data?: LaundryCheckResult;
  error?: string;
}

export type BabyAgeGroup = "0-6 ay (Yenidoğan)" | "6-18 ay" | "18+ ay";

export type BabySafetyVerdict =
  | "Bebek Cildi İçin Güvenli"
  | "Dikkatli Kullanım — Önlem Al"
  | "Önerilmez — Temas Riski";

export type BabyHazardCategory =
  | "Terletme / Pişik"
  | "Alerjen / Boya"
  | "Aksesuar / Yutma"
  | "Yıkama / Kimyasal";

export interface BabyHazardFlag {
  category: BabyHazardCategory;
  severity: "Yüksek" | "Orta";
  message: string;
}

export interface BabyWashProtocol {
  program: string;
  temperature: string;
  rinse: string;
  detergent: string;
  softener_allowed: boolean;
  ironing_tip: string;
}

export interface BabyStainPlan {
  first_step: string;
  safe_ingredients: string[];
  steps: string[];
  avoid: string[];
}

export interface BabyCareResult {
  detected_item: string;
  verdict: BabySafetyVerdict;
  safety_score: number;
  headline: string;
  skin_summary: string;
  hazard_flags: BabyHazardFlag[];
  wash_protocol: BabyWashProtocol;
  stain_plan: BabyStainPlan | null;
  engineer_note: string;
}

export interface BabyCareRequest {
  imageBase64?: string;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
  ageGroup?: BabyAgeGroup;
  topic?: string;
  extraNote?: string;
}

export interface BabyCareResponse {
  success: boolean;
  data?: BabyCareResult;
  error?: string;
}

