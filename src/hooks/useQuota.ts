"use client";

import { useCallback, useEffect, useState } from "react";
import { doc, onSnapshot, setDoc, type Unsubscribe } from "firebase/firestore";
import { APP_CONFIG } from "@/config/app.config";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { useAuth } from "@/components/auth/AuthContext";
import { storageService } from "@/services/storage/storageService";
import type { UserQuotaState } from "@/types/storage";

const DEFAULT_PREVIEW_QUOTA: UserQuotaState = {
  ownerId: "",
  remainingCredits: APP_CONFIG.quota.initialFreeScans,
  totalUsed: 0,
  isPro: false,
  waitlistJoined: false,
  updatedAt: "",
};

export function useQuota() {
  const { user, isAuthLoading, signInWithGoogle } = useAuth();
  const [quota, setQuota] = useState<UserQuotaState>(DEFAULT_PREVIEW_QUOTA);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      setQuota(DEFAULT_PREVIEW_QUOTA);
      setIsLoaded(true);
      return;
    }

    const path = `quotas/${user.uid}`;
    const ref = doc(db, "quotas", user.uid);
    let unsub: Unsubscribe | null = null;

    unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          setQuota(snap.data() as UserQuotaState);
          setIsLoaded(true);
        } else {
          const initial: UserQuotaState = {
            ownerId: user.uid,
            remainingCredits: APP_CONFIG.quota.initialFreeScans,
            totalUsed: 0,
            isPro: false,
            waitlistJoined: false,
            updatedAt: new Date().toISOString(),
          };
          setQuota(initial);
          setIsLoaded(true);
          void setDoc(ref, initial).catch((err) =>
            handleFirestoreError(err, OperationType.CREATE, path)
          );
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, path);
      }
    );

    return () => {
      unsub?.();
    };
  }, [user, isAuthLoading]);

  const ensureSignedIn = useCallback(async () => {
    if (user) return user;
    return signInWithGoogle();
  }, [user, signInWithGoogle]);

  const consumeCredit = useCallback(async () => {
    const active = await ensureSignedIn();
    if (!active) return null;
    const next = await storageService.decrementCredit();
    setQuota(next);
    return next;
  }, [ensureSignedIn]);

  const addDemoCredits = useCallback(
    async (amount = APP_CONFIG.quota.demoBonusScans) => {
      const active = await ensureSignedIn();
      if (!active) return null;
      const next = await storageService.addCredits(amount);
      setQuota(next);
      return next;
    },
    [ensureSignedIn]
  );

  const joinWaitlist = useCallback(async () => {
    const active = await ensureSignedIn();
    if (!active) return null;
    const next = await storageService.joinWaitlist();
    setQuota(next);
    return next;
  }, [ensureSignedIn]);

  const hasCredits = quota.isPro || quota.remainingCredits > 0;

  return {
    quota,
    isLoaded,
    hasCredits,
    consumeCredit,
    addDemoCredits,
    joinWaitlist,
  };
}
