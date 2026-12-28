import type { GarmentCategoryId, LabelAnalysisResult, VerdictLabel } from "./analysis";

export interface ScanRecord {
  id: string;
  createdAt: string; // ISO timestamp
  category: GarmentCategoryId;
  /** Kullanıcının opsiyonel olarak düzenleyebileceği ürün/marka notu */
  customTitle?: string;
  /** IndexedDB'de saklanan sıkıştırılmış önizleme (data URL) */
  thumbnailDataUrl: string;
  /** Başarılı analiz sonucu */
  analysis: LabelAnalysisResult;
  /** Favori durumu */
  isFavorite: boolean;
}

export interface UserQuotaState {
  remainingCredits: number;
  totalUsed: number;
  isPro: boolean;
  waitlistJoined: boolean;
  updatedAt: string;
}

export interface StorageFilter {
  category?: GarmentCategoryId | "all";
  favoritesOnly?: boolean;
  verdict?: "all" | VerdictLabel;
  searchQuery?: string;
}
