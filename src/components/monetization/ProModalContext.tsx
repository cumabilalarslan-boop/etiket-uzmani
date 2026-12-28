"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { ProUpgradeModal } from "@/components/monetization/ProUpgradeModal";

interface ProModalContextValue {
  openProModal: (reason?: "quota_exhausted" | "explore") => void;
  closeProModal: () => void;
}

const ProModalContext = createContext<ProModalContextValue | null>(null);

export function ProModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState<"quota_exhausted" | "explore">("explore");

  const openProModal = useCallback((nextReason: "quota_exhausted" | "explore" = "explore") => {
    setReason(nextReason);
    setIsOpen(true);
  }, []);

  const closeProModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ProModalContext.Provider value={{ openProModal, closeProModal }}>
      {children}
      <ProUpgradeModal isOpen={isOpen} reason={reason} onClose={closeProModal} />
    </ProModalContext.Provider>
  );
}

export function useProModal(): ProModalContextValue {
  const ctx = useContext(ProModalContext);
  if (!ctx) {
    throw new Error("useProModal must be used inside ProModalProvider");
  }
  return ctx;
}
