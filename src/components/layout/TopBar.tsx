"use client";

import Link from "next/link";
import { Palette, Sparkles, Tag } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { useQuota } from "@/hooks/useQuota";
import { useProModal } from "@/components/monetization/ProModalContext";
import { useStudioTheme } from "@/components/theme/ThemeContext";

export function TopBar() {
  const { quota, isLoaded } = useQuota();
  const { openProModal } = useProModal();
  const { theme, openThemePicker } = useStudioTheme();

  const isLow = quota.remainingCredits === 1;
  const isEmpty = !quota.isPro && quota.remainingCredits === 0;

  const badgeTone = isEmpty
    ? "bg-terracotta text-white shadow-sm"
    : isLow
      ? "bg-amber text-white shadow-sm"
      : "bg-gradient-to-r from-[#D95338] to-[#E09F3E] text-white shadow-sm";

  return (
    <header
      style={{ backgroundColor: theme.chromeBg }}
      className="shrink-0 z-30 border-b border-white/10 px-4 pb-3 pt-safe backdrop-blur-md transition-colors duration-300"
    >
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          <div
            style={{ backgroundColor: theme.activePillBg }}
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition group-active:scale-95"
          >
            <Tag className="h-4.5 w-4.5" strokeWidth={2.3} />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#162722] bg-[#F5C16C]" />
          </div>
          <div className="leading-tight min-w-0">
            <span className="block truncate font-serif text-[18px] font-semibold tracking-tight text-cream">
              {APP_CONFIG.name}
            </span>
            <span className="block truncate text-[9.5px] font-semibold uppercase tracking-[0.15em] text-[#F5D69E]">
              {theme.id === "newyear" ? "Yılbaşı Özel Studio" : "Tekstil Analiz Studio"}
            </span>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Tema Değiştirici Butonu */}
          <button
            type="button"
            onClick={openThemePicker}
            aria-label="Fon temasını değiştir"
            title={`Tema: ${theme.label}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-cream transition hover:bg-white/20 active:scale-95"
          >
            <Palette className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => openProModal(isEmpty ? "quota_exhausted" : "explore")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition hover:brightness-110 active:scale-95 ${badgeTone}`}
            aria-label="Kalan tarama hakkı"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>
              {!isLoaded
                ? "..."
                : quota.isPro
                  ? "Pro"
                  : `${quota.remainingCredits} Hak`}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
