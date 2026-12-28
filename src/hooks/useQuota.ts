"use client";

import { useCallback, useEffect, useState } from "react";
import { APP_CONFIG } from "@/config/app.config";
import {
  STORAGE_CHANGE_EVENT,
  storageService,
} from "@/services/storage/storageService";
import type { UserQuotaState } from "@/types/storage";

const INITIAL_QUOTA: UserQuotaState = {
  remainingCredits: APP_CONFIG.quota.initialFreeScans,
  totalUsed: 0,
  isPro: false,
  waitlistJoined: false,
  updatedAt: "",
};

export function useQuota() {
  const [quota, setQuota] = useState<UserQuotaState>(INITIAL_QUOTA);
  const [isLoaded, setIsLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const next = await storageService.getQuota();
    setQuota(next);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    void refresh();

    const handleChange = (event: Event) => {
      const detail = (event as CustomEvent<{ scope: string }>).detail;
      if (!detail || detail.scope === "quota" || detail.scope === "all") {
        void refresh();
      }
    };

    window.addEventListener(STORAGE_CHANGE_EVENT, handleChange);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, handleChange);
  }, [refresh]);

  const consumeCredit = useCallback(async () => {
    const next = await storageService.decrementCredit();
    setQuota(next);
    return next;
  }, []);

  const addDemoCredits = useCallback(async (amount = APP_CONFIG.quota.demoBonusScans) => {
    const next = await storageService.addCredits(amount);
    setQuota(next);
    return next;
  }, []);

  const joinWaitlist = useCallback(async () => {
    const next = await storageService.joinWaitlist();
    setQuota(next);
    return next;
  }, []);

  const hasCredits = quota.isPro || quota.remainingCredits > 0;

  return {
    quota,
    isLoaded,
    hasCredits,
    refresh,
    consumeCredit,
    addDemoCredits,
    joinWaitlist,
  };
}
