"use client";

import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import type { FiberItem, FiberTypeTR } from "@/types/analysis";

interface FiberBarChartProps {
  fibers: FiberItem[];
}

const FIBER_COLOR_PALETTE: Record<FiberTypeTR, string[]> = {
  Doğal: ["#4A6B5D", "#6C8E7D", "#8BA99A"],
  "Yarı Sentetik": ["#5E8194", "#7E9FB0", "#9EB9C7"],
  Sentetik: ["#C88A2E", "#C4533D", "#A96E4B"],
};

const FIBER_BADGE_STYLE: Record<FiberTypeTR, string> = {
  Doğal: "bg-emerald-soft text-emerald-brand",
  "Yarı Sentetik": "bg-sage-soft text-sage",
  Sentetik: "bg-amber-soft text-amber",
};

function getFiberColor(type: FiberTypeTR, index: number): string {
  const palette = FIBER_COLOR_PALETTE[type] ?? FIBER_COLOR_PALETTE.Sentetik;
  return palette[index % palette.length] ?? "#4A6B5D";
}

export function FiberBarChart({ fibers }: FiberBarChartProps) {
  if (!fibers || fibers.length === 0) return null;

  const totalPct = fibers.reduce((sum, f) => sum + (f.percentage || 0), 0) || 100;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 }}
      className="rounded-[24px] border border-border-soft bg-surface p-5 shadow-[0_1px_4px_rgba(26,26,26,0.03)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-sage" />
          <h3 className="font-serif text-base font-semibold text-ink">
            Lif (İçerik) Dağılımı
          </h3>
        </div>
        <span className="text-[11px] font-medium text-ink-subtle">
          {fibers.length} bileşen
        </span>
      </div>

      {/* Yatay segmentli bar grafiği */}
      <div
        className="mt-3.5 flex h-3.5 w-full overflow-hidden rounded-full bg-linen p-0.5 gap-0.5"
        role="img"
        aria-label={fibers.map((f) => `%${f.percentage} ${f.name}`).join(", ")}
      >
        {fibers.map((fiber, idx) => {
          const widthPct = Math.max(4, (fiber.percentage / totalPct) * 100);
          return (
            <motion.div
              key={`${fiber.name}-${idx}`}
              initial={{ width: 0 }}
              animate={{ width: `${widthPct}%` }}
              transition={{ duration: 0.7, delay: 0.1 + idx * 0.08, ease: "easeOut" }}
              style={{ backgroundColor: getFiberColor(fiber.type, idx) }}
              className="h-full rounded-full first:rounded-l-full last:rounded-r-full"
              title={`%${fiber.percentage} ${fiber.name}`}
            />
          );
        })}
      </div>

      {/* Lif detay listesi */}
      <ul className="mt-4 divide-y divide-border-soft/70">
        {fibers.map((fiber, idx) => (
          <li key={`${fiber.name}-${idx}`} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: getFiberColor(fiber.type, idx) }}
                />
                <span className="truncate text-sm font-semibold text-ink">
                  %{fiber.percentage} {fiber.name}
                </span>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${FIBER_BADGE_STYLE[fiber.type]}`}
              >
                {fiber.type}
              </span>
            </div>
            <p className="mt-1 pl-4.5 text-xs leading-relaxed text-ink-muted">
              {fiber.short_note}
            </p>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
