"use client";

import Link from "next/link";
import { Sparkles, Tag } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { useQuota } from "@/hooks/useQuota";
import { useProModal } from "@/components/monetization/ProModalContext";

export function TopBar() {
  const { quota, isLoaded } = useQuota();
  const { openProModal } = useProModal();

  const isLow = quota.remainingCredits === 1;
  const isEmpty = !quota.isPro && quota.remainingCredits === 0;

  const badgeTone = isEmpty
    ? "border-terracotta/30 bg-terracotta-soft text-terracotta"
    : isLow
      ? "border-amber/35 bg-amber-soft text-amber"
      : "border-border-soft bg-surface text-ink";

  return (
    <header className="sticky top-0 z-30 border-b border-border-soft/80 bg-cream/90 px-4 pb-3 pt-safe backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage text-cream shadow-xs transition group-active:scale-95">
            <Tag className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <span className="block font-serif text-[17px] font-semibold tracking-tight text-ink">
              {APP_CONFIG.name}
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-subtle">
              Tekstil Analiz Lab
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => openProModal(isEmpty ? "quota_exhausted" : "explore")}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${badgeTone}`}
          aria-label="Kalan tarama hakkı"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>
            {!isLoaded
              ? "..."
              : quota.isPro
                ? "Pro Sınırsız"
                : `${quota.remainingCredits} Hak`}
          </span>
        </button>
      </div>
    </header>
  );
}
