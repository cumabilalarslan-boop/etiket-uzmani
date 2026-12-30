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
