import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { APP_CONFIG } from "@/config/app.config";
import type { ScanRecord, StorageFilter, UserQuotaState } from "@/types/storage";
import type { IStorageService } from "./storageInterface";

interface EtiketUzmaniDB extends DBSchema {
  scans: {
    key: string;
    value: ScanRecord;
    indexes: {
      "by-createdAt": string;
      "by-category": string;
    };
  };
  meta: {
    key: string;
    value: UserQuotaState;
  };
}

const DB_NAME = "etiket_uzmani_db";
const DB_VERSION = 1;
const QUOTA_KEY = "user_quota_v1";
const FALLBACK_SCANS_KEY = "etiket_uzmani_scans_fallback";
const FALLBACK_QUOTA_KEY = "etiket_uzmani_quota_fallback";

function createDefaultQuota(): UserQuotaState {
  return {
    remainingCredits: APP_CONFIG.quota.initialFreeScans,
    totalUsed: 0,
    isPro: false,
    waitlistJoined: false,
    updatedAt: new Date().toISOString(),
  };
}

function applyFilters(records: ScanRecord[], filter?: StorageFilter): ScanRecord[] {
  const sorted = [...records].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (!filter) return sorted;

  return sorted.filter((record) => {
    if (filter.favoritesOnly && !record.isFavorite) return false;
    if (filter.category && filter.category !== "all" && record.category !== filter.category) {
      return false;
    }
    if (
      filter.verdict &&
      filter.verdict !== "all" &&
      record.analysis.verdict !== filter.verdict
    ) {
      return false;
    }
    if (filter.searchQuery && filter.searchQuery.trim().length > 0) {
      const q = filter.searchQuery.toLocaleLowerCase("tr-TR").trim();
      const haystack = [
        record.customTitle ?? "",
        record.analysis.headline ?? "",
        record.analysis.engineer_comment ?? "",
        record.analysis.story_summary ?? "",
        ...(record.analysis.fibers?.map((f) => f.name) ?? []),
      ]
        .join(" ")
        .toLocaleLowerCase("tr-TR");
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export class IndexedDbStorageAdapter implements IStorageService {
  private dbPromise: Promise<IDBPDatabase<EtiketUzmaniDB>> | null = null;

  private isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  private async getDb(): Promise<IDBPDatabase<EtiketUzmaniDB> | null> {
    if (!this.isBrowser() || !("indexedDB" in window)) {
      return null;
    }
    if (!this.dbPromise) {
      this.dbPromise = openDB<EtiketUzmaniDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
          if (!db.objectStoreNames.contains("scans")) {
            const scanStore = db.createObjectStore("scans", { keyPath: "id" });
            scanStore.createIndex("by-createdAt", "createdAt");
            scanStore.createIndex("by-category", "category");
          }
          if (!db.objectStoreNames.contains("meta")) {
            db.createObjectStore("meta");
          }
        },
      });
    }
    try {
      return await this.dbPromise;
    } catch {
      // Gizli mod vb. ortamlarda IndexedDB engellenirse localStorage fallback'ine düş
      return null;
    }
  }

  private readFallbackScans(): ScanRecord[] {
    if (!this.isBrowser()) return [];
    try {
      const raw = window.localStorage.getItem(FALLBACK_SCANS_KEY);
      return raw ? (JSON.parse(raw) as ScanRecord[]) : [];
    } catch {
      return [];
    }
  }

  private writeFallbackScans(records: ScanRecord[]): void {
    if (!this.isBrowser()) return;
    try {
      window.localStorage.setItem(FALLBACK_SCANS_KEY, JSON.stringify(records));
    } catch {
      // Kota aşımı durumunda sessizce yut
    }
  }

  private readFallbackQuota(): UserQuotaState {
    if (!this.isBrowser()) return createDefaultQuota();
    try {
      const raw = window.localStorage.getItem(FALLBACK_QUOTA_KEY);
      return raw ? (JSON.parse(raw) as UserQuotaState) : createDefaultQuota();
    } catch {
      return createDefaultQuota();
    }
  }

  private writeFallbackQuota(quota: UserQuotaState): void {
    if (!this.isBrowser()) return;
    try {
      window.localStorage.setItem(FALLBACK_QUOTA_KEY, JSON.stringify(quota));
    } catch {
      // no-op
    }
  }

  async getScans(filter?: StorageFilter): Promise<ScanRecord[]> {
    const db = await this.getDb();
    if (!db) {
      return applyFilters(this.readFallbackScans(), filter);
    }
    const all = await db.getAll("scans");
    return applyFilters(all, filter);
  }

  async getScanById(id: string): Promise<ScanRecord | null> {
    const db = await this.getDb();
    if (!db) {
      return this.readFallbackScans().find((item) => item.id === id) ?? null;
    }
    return (await db.get("scans", id)) ?? null;
  }

  async saveScan(record: ScanRecord): Promise<ScanRecord> {
    const db = await this.getDb();
    if (!db) {
      const scans = this.readFallbackScans().filter((s) => s.id !== record.id);
      scans.unshift(record);
      this.writeFallbackScans(scans);
      return record;
    }
    await db.put("scans", record);
    return record;
  }

  async toggleFavorite(id: string): Promise<ScanRecord | null> {
    const existing = await this.getScanById(id);
    if (!existing) return null;
    const updated: ScanRecord = { ...existing, isFavorite: !existing.isFavorite };
    return this.saveScan(updated);
  }

  async updateScanTitle(id: string, customTitle: string): Promise<ScanRecord | null> {
    const existing = await this.getScanById(id);
    if (!existing) return null;
    const updated: ScanRecord = {
      ...existing,
      customTitle: customTitle.trim() || undefined,
    };
    return this.saveScan(updated);
  }

  async deleteScan(id: string): Promise<void> {
    const db = await this.getDb();
    if (!db) {
      const scans = this.readFallbackScans().filter((s) => s.id !== id);
      this.writeFallbackScans(scans);
      return;
    }
    await db.delete("scans", id);
  }

  async clearAllScans(): Promise<void> {
    const db = await this.getDb();
    if (!db) {
      this.writeFallbackScans([]);
      return;
    }
    await db.clear("scans");
  }

  async getQuota(): Promise<UserQuotaState> {
    const db = await this.getDb();
    if (!db) {
      return this.readFallbackQuota();
    }
    const existing = await db.get("meta", QUOTA_KEY);
    if (existing) return existing;

    const initial = createDefaultQuota();
    await db.put("meta", initial, QUOTA_KEY);
    return initial;
  }

  private async saveQuota(next: UserQuotaState): Promise<UserQuotaState> {
    const stamped: UserQuotaState = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    const db = await this.getDb();
    if (!db) {
      this.writeFallbackQuota(stamped);
      return stamped;
    }
    await db.put("meta", stamped, QUOTA_KEY);
    return stamped;
  }

  async decrementCredit(): Promise<UserQuotaState> {
    const current = await this.getQuota();
    if (current.isPro) {
      return this.saveQuota({ ...current, totalUsed: current.totalUsed + 1 });
    }
    return this.saveQuota({
      ...current,
      remainingCredits: Math.max(0, current.remainingCredits - 1),
      totalUsed: current.totalUsed + 1,
    });
  }

  async addCredits(amount: number): Promise<UserQuotaState> {
    const current = await this.getQuota();
    return this.saveQuota({
      ...current,
      remainingCredits: current.remainingCredits + Math.max(0, amount),
    });
  }

  async joinWaitlist(): Promise<UserQuotaState> {
    const current = await this.getQuota();
    return this.saveQuota({
      ...current,
      waitlistJoined: true,
    });
  }

  async resetQuotaForDemo(): Promise<UserQuotaState> {
    return this.saveQuota(createDefaultQuota());
  }
}
