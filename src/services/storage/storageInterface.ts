import type { ScanRecord, StorageFilter, UserQuotaState } from "@/types/storage";

/**
 * Veri saklama soyutlama katmanı.
 * MVP aşamasında IndexedDB adaptörü kullanılır;
 * ileride Supabase veya Firebase'e geçerken yalnızca bu arayüzü uygulayan yeni bir adaptör yazılır.
 */
export interface IStorageService {
  // Tarama Geçmişi
  getScans(filter?: StorageFilter): Promise<ScanRecord[]>;
  getScanById(id: string): Promise<ScanRecord | null>;
  saveScan(record: ScanRecord): Promise<ScanRecord>;
  toggleFavorite(id: string): Promise<ScanRecord | null>;
  updateScanTitle(id: string, customTitle: string): Promise<ScanRecord | null>;
  deleteScan(id: string): Promise<void>;
  clearAllScans(): Promise<void>;

  // Kullanım Hakkı (Freemium)
  getQuota(): Promise<UserQuotaState>;
  decrementCredit(): Promise<UserQuotaState>;
  addCredits(amount: number): Promise<UserQuotaState>;
  joinWaitlist(): Promise<UserQuotaState>;
  resetQuotaForDemo(): Promise<UserQuotaState>;
}
