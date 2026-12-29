import type { GarmentCategoryId, LabelAnalysisResult, VerdictLabel } from "./analysis";

export interface ScanRecord {
  id: string;
  ownerId: string;
  createdAt: string; // ISO timestamp
  category: GarmentCategoryId;
  /** Kullanıcının opsiyonel olarak düzenleyebileceği ürün/marka notu */
  customTitle?: string;
  /** Kullanıcının girdiği veya linkten çekilen opsiyonel fiyat (TL) */
  priceTl?: number;
  /** Online ürün linkinden analiz edildiyse kaynak URL */
  sourceUrl?: string;
  /** Sıkıştırılmış önizleme görseli (data URL) */
  thumbnailDataUrl: string;
  /** Başarılı analiz sonucu */
  analysis: LabelAnalysisResult;
  /** Favori durumu */
  isFavorite: boolean;
}

export interface UserQuotaState {
  ownerId: string;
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
