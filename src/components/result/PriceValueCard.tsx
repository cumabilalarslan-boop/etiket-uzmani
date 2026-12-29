"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Scale, Tag, TrendingDown } from "lucide-react";
import type { PriceEvaluation, PriceVerdict } from "@/types/analysis";

interface PriceValueCardProps {
  evaluation?: PriceEvaluation | null;
}

const PRICE_STYLES: Record<
  PriceVerdict,
  {
    badgeBg: string;
    badgeText: string;
    border: string;
    iconBg: string;
    Icon: typeof BadgeCheck;
  }
> = {
  Fırsat: {
    badgeBg: "bg-emerald-soft",
    badgeText: "text-emerald-brand",
    border: "border-emerald-brand/25",
    iconBg: "bg-emerald-soft text-emerald-brand",
    Icon: BadgeCheck,
  },
  Makul: {
    badgeBg: "bg-sage-soft",
    badgeText: "text-sage",
    border: "border-sage/25",
    iconBg: "bg-sage-soft text-sage",
    Icon: Scale,
  },
  Pahalı: {
    badgeBg: "bg-terracotta-soft",
    badgeText: "text-terracotta",
    border: "border-terracotta/30",
    iconBg: "bg-terracotta-soft text-terracotta",
    Icon: TrendingDown,
  },
};

export function PriceValueCard({ evaluation }: PriceValueCardProps) {
  if (!evaluation || !evaluation.price_tl || evaluation.price_tl <= 0) {
    return null;
  }

  const style = PRICE_STYLES[evaluation.verdict] ?? PRICE_STYLES.Makul;
  const VerdictIcon = style.Icon;
  const formattedPrice = Math.round(evaluation.price_tl).toLocaleString("tr-TR");

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={`glass-card rounded-[24px] border ${style.border} p-4 shadow-[0_2px_10px_rgba(26,26,26,0.04)]`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}
          >
            <Tag className="h-4 w-4" strokeWidth={1.85} />
          </span>
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.11em] text-ink-subtle">
              Fiyat / Kalite Dedektörü
            </p>
            <p className="font-serif text-base font-semibold text-ink">
              {formattedPrice} TL
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${style.badgeBg} ${style.badgeText}`}
        >
          <VerdictIcon className="h-3.5 w-3.5" strokeWidth={2} />
          <span>{evaluation.verdict}</span>
        </span>
      </div>

      {evaluation.summary && (
        <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
          {evaluation.summary}
        </p>
      )}
    </motion.section>
  );
}
