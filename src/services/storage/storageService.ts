import type { ScanRecord, StorageFilter, UserQuotaState } from "@/types/storage";
import { IndexedDbStorageAdapter } from "./indexedDbAdapter";
import type { IStorageService } from "./storageInterface";

export const STORAGE_CHANGE_EVENT = "etiket-uzmani:storage-changed";

function notifyStorageChange(scope: "quota" | "scans" | "all"): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(STORAGE_CHANGE_EVENT, { detail: { scope } }));
}

/**
 * Uygulamanın tek veri erişim noktası.
 * İleride Supabase/Firebase adaptörü yazıldığında yalnızca `adapter` örneği değiştirilir.
 */
class StorageServiceFacade implements IStorageService {
  private adapter: IStorageService;

  constructor(adapter: IStorageService) {
    this.adapter = adapter;
  }

  getScans(filter?: StorageFilter): Promise<ScanRecord[]> {
    return this.adapter.getScans(filter);
  }

  getScanById(id: string): Promise<ScanRecord | null> {
    return this.adapter.getScanById(id);
  }

  async saveScan(record: ScanRecord): Promise<ScanRecord> {
    const saved = await this.adapter.saveScan(record);
    notifyStorageChange("scans");
    return saved;
  }

  async toggleFavorite(id: string): Promise<ScanRecord | null> {
    const updated = await this.adapter.toggleFavorite(id);
    notifyStorageChange("scans");
    return updated;
  }

  async updateScanTitle(id: string, customTitle: string): Promise<ScanRecord | null> {
    const updated = await this.adapter.updateScanTitle(id, customTitle);
    notifyStorageChange("scans");
    return updated;
  }

  async deleteScan(id: string): Promise<void> {
    await this.adapter.deleteScan(id);
    notifyStorageChange("scans");
  }

  async clearAllScans(): Promise<void> {
    await this.adapter.clearAllScans();
    notifyStorageChange("scans");
  }

  getQuota(): Promise<UserQuotaState> {
    return this.adapter.getQuota();
  }

  async decrementCredit(): Promise<UserQuotaState> {
    const next = await this.adapter.decrementCredit();
    notifyStorageChange("quota");
    return next;
  }

  async addCredits(amount: number): Promise<UserQuotaState> {
    const next = await this.adapter.addCredits(amount);
    notifyStorageChange("quota");
    return next;
  }

  async joinWaitlist(): Promise<UserQuotaState> {
    const next = await this.adapter.joinWaitlist();
    notifyStorageChange("quota");
    return next;
  }

  async resetQuotaForDemo(): Promise<UserQuotaState> {
    const next = await this.adapter.resetQuotaForDemo();
    notifyStorageChange("quota");
    return next;
  }
}

export const storageService = new StorageServiceFacade(new IndexedDbStorageAdapter());
