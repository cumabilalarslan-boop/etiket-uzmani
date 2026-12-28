"use client";

import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, Globe, Heart } from "lucide-react";
import { CATEGORY_MAP } from "@/data/categories";
import type { GarmentCategoryId, VerdictLabel } from "@/types/analysis";

interface ScoreHeroCardProps {
  score: number;
  verdict: VerdictLabel;
  headline: string;
  category: GarmentCategoryId;
  detectedLanguage?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

const VERDICT_STYLES: Record<
  VerdictLabel,
  {
    badgeBg: string;
    badgeText: string;
    ringStroke: string;
    icon: typeof CheckCircle2;
  }
> = {
  Alınabilir: {
    badgeBg: "bg-emerald-soft",
    badgeText: "text-emerald-brand",
    ringStroke: "#3F7D58",
    icon: CheckCircle2,
  },
  "Dikkatli Ol": {
    badgeBg: "bg-amber-soft",
    badgeText: "text-amber",
    ringStroke: "#C88A2E",
    icon: AlertTriangle,
  },
  "Uzak Dur": {
    badgeBg: "bg-terracotta-soft",
    badgeText: "text-terracotta",
    ringStroke: "#C4533D",
    icon: XCircle,
  },
};

export function ScoreHeroCard({
  score,
  verdict,
  headline,
  category,
  detectedLanguage,
  isFavorite = false,
  onToggleFavorite,
}: ScoreHeroCardProps) {
  const style = VERDICT_STYLES[verdict] ?? VERDICT_STYLES["Dikkatli Ol"];
  const VerdictIcon = style.icon;
  const categoryLabel = CATEGORY_MAP[category]?.shortLabel ?? "Diğer";

  const clampedScore = Math.min(10, Math.max(1, score));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clampedScore / 10);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-[28px] border border-border-soft bg-surface p-5 shadow-[0_2px_14px_rgba(26,26,26,0.04)]"
    >
      {/* Üst meta satırı */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-ink border border-border-soft">
            {categoryLabel}
          </span>
          {detectedLanguage && (
            <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium text-ink-muted border border-border-soft">
              <Globe className="h-3 w-3 text-sage" />
              <span>{detectedLanguage}</span>
            </span>
          )}
        </div>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-90 ${
              isFavorite
                ? "border-terracotta/30 bg-terracotta-soft text-terracotta"
                : "border-border-soft bg-cream text-ink-subtle hover:text-ink"
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
          </button>
        )}
      </div>

      {/* Skor dairesi ve karar */}
      <div className="mt-4 flex items-center gap-5">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="#ECE9E2"
              strokeWidth="8"
            />
            <motion.circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke={style.ringStroke}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-serif text-[30px] font-semibold leading-none text-ink">
              {Number.isInteger(clampedScore) ? clampedScore : clampedScore.toFixed(1)}
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-ink-subtle">/ 10</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${style.badgeBg} ${style.badgeText}`}
          >
            <VerdictIcon className="h-3.5 w-3.5" />
            <span>{verdict}</span>
          </span>

          <h2 className="font-serif text-[19px] font-semibold leading-snug tracking-tight text-ink">
            {headline}
          </h2>
        </div>
      </div>
    </motion.section>
  );
}
