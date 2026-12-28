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
    ? "bg-terracotta text-white shadow-sm"
    : isLow
      ? "bg-amber text-white shadow-sm"
      : "bg-gradient-to-r from-[#D95338] to-[#E09F3E] text-white shadow-sm";

  return (
    <header className="shrink-0 z-30 border-b border-white/10 bg-[#162722]/92 px-4 pb-3 pt-safe backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-coral text-white shadow-sm transition group-active:scale-95">
            <Tag className="h-4.5 w-4.5" strokeWidth={2.3} />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#162722] bg-[#E09F3E]" />
          </div>
          <div className="leading-tight">
            <span className="block font-serif text-[18px] font-semibold tracking-tight text-cream">
              {APP_CONFIG.name}
            </span>
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#A8D5C5]">
              Tekstil Analiz Studio
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => openProModal(isEmpty ? "quota_exhausted" : "explore")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition hover:brightness-110 active:scale-95 ${badgeTone}`}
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
