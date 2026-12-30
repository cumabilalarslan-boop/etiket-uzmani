"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Palette, Sparkles, Tag, User } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { useAuth } from "@/components/auth/AuthContext";
import { useQuota } from "@/hooks/useQuota";
import { useProModal } from "@/components/monetization/ProModalContext";
import { useStudioTheme } from "@/components/theme/ThemeContext";
import { useNavigationHistory } from "@/components/layout/NavigationHistoryContext";
import { triggerHaptic } from "@/lib/haptics";

export function TopBar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { quota, isLoaded } = useQuota();
  const { openProModal } = useProModal();
  const { theme, openThemePicker } = useStudioTheme();
  const { canGoBack, goBack } = useNavigationHistory();

  const isLow = quota.remainingCredits === 1;
  const isEmpty = !quota.isPro && quota.remainingCredits === 0;
  const isProfileActive = pathname.startsWith("/profile");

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
        <div className="flex items-center gap-2 min-w-0">
          {canGoBack && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(12);
                goBack();
              }}
              aria-label="Önceki ekrana geri dön"
              title="Geri dön"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/12 text-cream transition hover:bg-white/25 active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
            </button>
          )}
          <Link href="/" className="flex items-center gap-2.5 group min-w-0">
            <div
              style={{ backgroundColor: theme.activePillBg }}
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition group-active:scale-95"
            >
              <Tag className="h-4.5 w-4.5" strokeWidth={1.9} />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#162722] bg-[#F5C16C]" />
            </div>
            <div className="leading-tight min-w-0">
              <span className="block truncate font-serif text-[17px] font-semibold tracking-tight text-cream">
                {APP_CONFIG.name}
              </span>
              <span className="block truncate text-[9.5px] font-semibold uppercase tracking-[0.15em] text-[#F5D69E]">
                {theme.id === "newyear" ? "Yılbaşı Özel Studio" : "Tekstil Analiz Studio"}
              </span>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Tema Değiştirici */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              openThemePicker();
            }}
            aria-label="Fon temasını değiştir"
            title={`Tema: ${theme.label}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-cream transition hover:bg-white/20 active:scale-95"
          >
            <Palette className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {/* Profil & Gardırop Karnesi */}
          <Link
            href="/profile"
            onClick={() => triggerHaptic(12)}
            aria-label="Profil ve haklarım"
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition active:scale-95 ${
              isProfileActive
                ? "border-transparent bg-coral text-white"
                : "border-white/15 bg-white/10 text-cream hover:bg-white/20"
            }`}
          >
            {user?.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.photoURL}
                alt="Profil"
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <User className="h-4 w-4" strokeWidth={1.75} />
            )}
          </Link>

          {/* Kalan Hak Rozeti */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              openProModal(isEmpty ? "quota_exhausted" : "explore");
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition hover:brightness-110 active:scale-95 ${badgeTone}`}
            aria-label="Kalan tarama hakkı"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>
              {!isLoaded
                ? "..."
                : quota.isPro
                  ? "Pro"
                  : `${quota.remainingCredits}`}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
