"use client";

import { useCallback, useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { useAuth } from "@/components/auth/AuthContext";
import { storageService } from "@/services/storage/storageService";
import type { ScanRecord } from "@/types/storage";

export function useScanHistory() {
  const { user, isAuthLoading } = useAuth();
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      setScans([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const q = query(collection(db, "scans"), where("ownerId", "==", user.uid));
    let unsub: Unsubscribe | null = null;

    unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as ScanRecord)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        setScans(list);
        setIsLoading(false);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, "scans");
      }
    );

    return () => {
      unsub?.();
    };
  }, [user, isAuthLoading]);

  const toggleFavorite = useCallback(async (id: string) => {
    await storageService.toggleFavorite(id);
  }, []);

  const deleteScan = useCallback(async (id: string) => {
    await storageService.deleteScan(id);
  }, []);

  const updateTitle = useCallback(async (id: string, title: string) => {
    await storageService.updateScanTitle(id, title);
  }, []);

  const clearAll = useCallback(async () => {
    await storageService.clearAllScans();
  }, []);

  return {
    scans,
    isLoading,
    toggleFavorite,
    deleteScan,
    updateTitle,
    clearAll,
  };
}
