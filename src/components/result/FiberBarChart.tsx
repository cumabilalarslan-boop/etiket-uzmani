"use client";

import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import type { FiberItem, FiberTypeTR } from "@/types/analysis";

interface FiberBarChartProps {
  fibers: FiberItem[];
  /** Varsayılan true: ana ekranda sadece renkli bar + kısa lif rozetleri görünür; uzun açıklamalar akordeonda */
  compact?: boolean;
}

const FIBER_COLOR_PALETTE: Record<FiberTypeTR, string[]> = {
  Doğal: ["#1D5B4C", "#3A7D6B", "#699E8F"],
  "Yarı Sentetik": ["#25446E", "#486B99", "#7492BA"],
  Sentetik: ["#C97D16", "#D95338", "#9E5C3B"],
};

const FIBER_BADGE_STYLE: Record<FiberTypeTR, string> = {
  Doğal: "bg-emerald-soft text-emerald-brand",
  "Yarı Sentetik": "bg-denim-soft text-denim",
  Sentetik: "bg-amber-soft text-amber",
};

export function getFiberColor(type: FiberTypeTR, index: number): string {
  const palette = FIBER_COLOR_PALETTE[type] ?? FIBER_COLOR_PALETTE.Sentetik;
  return palette[index % palette.length] ?? "#1D5B4C";
}

export function FiberBarChart({ fibers, compact = true }: FiberBarChartProps) {
  if (!fibers || fibers.length === 0) return null;

  const totalPct = fibers.reduce((sum, f) => sum + (f.percentage || 0), 0) || 100;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.06 }}
      className="glass-card rounded-[24px] border border-white/80 p-4 shadow-[0_2px_10px_rgba(26,26,26,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-sage" strokeWidth={1.75} />
          <h3 className="font-serif text-base font-semibold text-ink">
            Kumaş İçeriği
          </h3>
        </div>
        <span className="text-[11px] font-medium text-ink-subtle">
          {fibers.length} lif
        </span>
      </div>

      {/* Yatay segmentli bar grafiği */}
      <div
        className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-linen p-0.5 gap-0.5"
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
              transition={{ duration: 0.65, delay: 0.08 + idx * 0.06, ease: "easeOut" }}
              style={{ backgroundColor: getFiberColor(fiber.type, idx) }}
              className="h-full rounded-full"
              title={`%${fiber.percentage} ${fiber.name}`}
            />
          );
        })}
      </div>

      {compact ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {fibers.map((fiber, idx) => (
            <span
              key={`${fiber.name}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-white px-2.5 py-1 text-xs font-semibold text-ink"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: getFiberColor(fiber.type, idx) }}
              />
              <span>
                %{fiber.percentage} {fiber.name}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold ${FIBER_BADGE_STYLE[fiber.type]}`}
              >
                {fiber.type}
              </span>
            </span>
          ))}
        </div>
      ) : (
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
      )}
    </motion.section>
  );
}
