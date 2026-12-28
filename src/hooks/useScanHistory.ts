"use client";

import { useCallback, useEffect, useState } from "react";
import {
  STORAGE_CHANGE_EVENT,
  storageService,
} from "@/services/storage/storageService";
import type { ScanRecord, StorageFilter } from "@/types/storage";

export function useScanHistory(filter?: StorageFilter) {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const category = filter?.category;
  const favoritesOnly = filter?.favoritesOnly;
  const verdict = filter?.verdict;
  const searchQuery = filter?.searchQuery;

  const refresh = useCallback(async () => {
    const list = await storageService.getScans({
      category,
      favoritesOnly,
      verdict,
      searchQuery,
    });
    setScans(list);
    setIsLoading(false);
  }, [category, favoritesOnly, verdict, searchQuery]);

  useEffect(() => {
    void refresh();

    const handleChange = (event: Event) => {
      const detail = (event as CustomEvent<{ scope: string }>).detail;
      if (!detail || detail.scope === "scans" || detail.scope === "all") {
        void refresh();
      }
    };

    window.addEventListener(STORAGE_CHANGE_EVENT, handleChange);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, handleChange);
  }, [refresh]);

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
    refresh,
    toggleFavorite,
    deleteScan,
    updateTitle,
    clearAll,
  };
}
