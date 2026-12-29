import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { APP_CONFIG } from "@/config/app.config";
import { auth, db, handleFirestoreError, OperationType } from "@/lib/firebase";
import type { ScanRecord, StorageFilter, UserQuotaState } from "@/types/storage";
import type { IStorageService } from "./storageInterface";

function requireCurrentUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error("Bu işlem için Google ile giriş yapmanız gerekiyor.");
  }
  return uid;
}

function createInitialQuota(uid: string): UserQuotaState {
  return {
    ownerId: uid,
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
    if (filter.verdict && filter.verdict !== "all" && record.analysis.verdict !== filter.verdict) {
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

export class FirestoreStorageAdapter implements IStorageService {
  async getScans(filter?: StorageFilter): Promise<ScanRecord[]> {
    const uid = auth.currentUser?.uid;
    if (!uid) return [];
    try {
      const q = query(collection(db, "scans"), where("ownerId", "==", uid));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => d.data() as ScanRecord);
      return applyFilters(list, filter);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, "scans");
    }
  }

  async getScanById(id: string): Promise<ScanRecord | null> {
    const uid = auth.currentUser?.uid;
    if (!uid) return null;
    const path = `scans/${id}`;
    try {
      const snap = await getDoc(doc(db, "scans", id));
      if (!snap.exists()) return null;
      const data = snap.data() as ScanRecord;
      return data.ownerId === uid ? data : null;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }

  async saveScan(record: ScanRecord): Promise<ScanRecord> {
    const uid = requireCurrentUid();
    const path = `scans/${record.id}`;
    const cleanAnalysis: Record<string, unknown> = {
      is_valid_label: record.analysis.is_valid_label,
      error_message: record.analysis.error_message ?? null,
      detected_language: record.analysis.detected_language,
      overall_score: record.analysis.overall_score,
      verdict: record.analysis.verdict,
      headline: record.analysis.headline,
      fibers: record.analysis.fibers,
      metrics: record.analysis.metrics,
      engineer_comment: record.analysis.engineer_comment,
      care_instructions: record.analysis.care_instructions,
      story_summary: record.analysis.story_summary,
    };
    if (record.analysis.machine_setting) {
      cleanAnalysis.machine_setting = record.analysis.machine_setting;
    }
    if (record.analysis.price_evaluation) {
      cleanAnalysis.price_evaluation = record.analysis.price_evaluation;
    }
    if (record.analysis.source_product_title) {
      cleanAnalysis.source_product_title = record.analysis.source_product_title.slice(0, 120);
    }

    const payload: Record<string, unknown> = {
      id: record.id,
      ownerId: uid,
      createdAt: record.createdAt,
      category: record.category,
      thumbnailDataUrl: record.thumbnailDataUrl,
      analysis: cleanAnalysis,
      isFavorite: Boolean(record.isFavorite),
    };
    if (record.customTitle && record.customTitle.trim().length > 0) {
      payload.customTitle = record.customTitle.trim().slice(0, 80);
    }
    if (
      typeof record.priceTl === "number" &&
      Number.isFinite(record.priceTl) &&
      record.priceTl > 0 &&
      record.priceTl <= 10_000_000
    ) {
      payload.priceTl = Math.round(record.priceTl);
    }
    if (record.sourceUrl && /^https?:\/\//i.test(record.sourceUrl.trim())) {
      payload.sourceUrl = record.sourceUrl
        .trim()
        .replace(/^https?:\/\//i, (m) => m.toLowerCase())
        .slice(0, 500);
    }

    try {
      await setDoc(doc(db, "scans", record.id), payload);
      return {
        ...record,
        ownerId: uid,
        customTitle: payload.customTitle as string | undefined,
        priceTl: payload.priceTl as number | undefined,
        sourceUrl: payload.sourceUrl as string | undefined,
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }

  async toggleFavorite(id: string): Promise<ScanRecord | null> {
    const existing = await this.getScanById(id);
    if (!existing) return null;
    const path = `scans/${id}`;
    const nextFav = !existing.isFavorite;
    try {
      await updateDoc(doc(db, "scans", id), { isFavorite: nextFav });
      return { ...existing, isFavorite: nextFav };
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  async updateScanTitle(id: string, customTitle: string): Promise<ScanRecord | null> {
    const existing = await this.getScanById(id);
    if (!existing) return null;
    const path = `scans/${id}`;
    const trimmed = customTitle.trim().slice(0, 80);
    try {
      await updateDoc(doc(db, "scans", id), {
        customTitle: trimmed.length > 0 ? trimmed : deleteField(),
      });
      return { ...existing, customTitle: trimmed.length > 0 ? trimmed : undefined };
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  async deleteScan(id: string): Promise<void> {
    requireCurrentUid();
    const path = `scans/${id}`;
    try {
      await deleteDoc(doc(db, "scans", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }

  async clearAllScans(): Promise<void> {
    const scans = await this.getScans();
    for (const s of scans) {
      await this.deleteScan(s.id);
    }
  }

  async getQuota(): Promise<UserQuotaState> {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      return createInitialQuota("");
    }
    const path = `quotas/${uid}`;
    try {
      const ref = doc(db, "quotas", uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        return snap.data() as UserQuotaState;
      }
      const initial = createInitialQuota(uid);
      await setDoc(ref, initial);
      return initial;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }

  private async writeQuota(uid: string, next: UserQuotaState): Promise<UserQuotaState> {
    const path = `quotas/${uid}`;
    const stamped: UserQuotaState = {
      ownerId: uid,
      remainingCredits: Math.min(1000, Math.max(0, Math.round(next.remainingCredits))),
      totalUsed: Math.max(0, Math.round(next.totalUsed)),
      isPro: next.isPro,
      waitlistJoined: Boolean(next.waitlistJoined),
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, "quotas", uid), stamped);
      return stamped;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  async decrementCredit(): Promise<UserQuotaState> {
    const uid = requireCurrentUid();
    const current = await this.getQuota();
    if (current.isPro) {
      return this.writeQuota(uid, { ...current, totalUsed: current.totalUsed + 1 });
    }
    return this.writeQuota(uid, {
      ...current,
      remainingCredits: Math.max(0, current.remainingCredits - 1),
      totalUsed: current.totalUsed + 1,
    });
  }

  async addCredits(amount: number): Promise<UserQuotaState> {
    const uid = requireCurrentUid();
    const current = await this.getQuota();
    const safeDelta = Math.min(20, Math.max(1, Math.round(amount)));
    return this.writeQuota(uid, {
      ...current,
      remainingCredits: Math.min(1000, current.remainingCredits + safeDelta),
    });
  }

  async joinWaitlist(): Promise<UserQuotaState> {
    const uid = requireCurrentUid();
    const current = await this.getQuota();
    return this.writeQuota(uid, {
      ...current,
      waitlistJoined: true,
    });
  }

  async resetQuotaForDemo(): Promise<UserQuotaState> {
    const uid = requireCurrentUid();
    return this.writeQuota(uid, createInitialQuota(uid));
  }
}
