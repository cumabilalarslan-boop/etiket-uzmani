"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ScanLine, Sparkles } from "lucide-react";
import { TEXTILE_LOADING_TIPS } from "@/data/textileTips";

interface ScannerLoadingProps {
  previewDataUrl: string;
  categoryLabel: string;
}

const SCAN_STAGES = [
  "Etiket metni ve semboller okunuyor...",
  "Lif karışımı ve kategori uyumu hesaplanıyor...",
  "Sonuç kartı hazırlanıyor...",
];

export function ScannerLoading({ previewDataUrl, categoryLabel }: ScannerLoadingProps) {
  const [tipIndex, setTipIndex] = useState(() =>
    Math.floor(Math.random() * TEXTILE_LOADING_TIPS.length)
  );
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const tipTimer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % TEXTILE_LOADING_TIPS.length);
    }, 3400);

    const stageTimer = setInterval(() => {
      setStageIndex((prev) => (prev + 1 < SCAN_STAGES.length ? prev + 1 : prev));
    }, 1400);

    return () => {
      clearInterval(tipTimer);
      clearInterval(stageTimer);
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3.5"
      aria-live="polite"
      aria-busy="true"
    >
      {/* Kompakt Canlı Tarama Bandı */}
      <div className="glass-card flex items-center gap-3.5 overflow-hidden rounded-[22px] border border-white/80 p-3 shadow-xs">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-ink">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewDataUrl}
            alt="Analiz edilen etiket"
            className="h-full w-full object-cover opacity-80"
          />
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="animate-scan-beam h-full w-full">
              <div className="h-[2px] w-full bg-emerald-300 shadow-[0_0_10px_2px_rgba(110,231,183,0.85)]" />
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-sage">
            <ScanLine className="h-3.5 w-3.5 animate-pulse" strokeWidth={2} />
            <span>{categoryLabel} · Analiz Ediliyor</span>
          </div>
          <p className="mt-0.5 truncate text-xs font-semibold text-ink">
            {SCAN_STAGES[stageIndex]}
          </p>
        </div>
      </div>

      {/* Sonuç Hero Kartı Skeleton Loading */}
      <div className="glass-card rounded-[28px] border border-white/80 p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="h-5 w-24 animate-pulse rounded-full bg-linen" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-linen" />
        </div>
        <div className="mt-4 flex items-center gap-5">
          <div className="h-24 w-24 shrink-0 animate-pulse rounded-full border-[8px] border-linen bg-cream/60" />
          <div className="flex-1 space-y-2.5">
            <div className="h-5 w-24 animate-pulse rounded-full bg-sage-soft" />
            <div className="h-4 w-full animate-pulse rounded-lg bg-linen" />
            <div className="h-4 w-3/4 animate-pulse rounded-lg bg-linen" />
          </div>
        </div>
      </div>

      {/* 4 Metrik Kartı Skeleton Loading */}
      <div className="glass-card space-y-3.5 rounded-[24px] border border-white/80 p-5 shadow-xs">
        <div className="h-4 w-32 animate-pulse rounded-lg bg-linen" />
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="h-3 w-28 animate-pulse rounded-md bg-linen" />
              <div className="h-4 w-16 animate-pulse rounded-full bg-linen" />
            </div>
            <div className="h-2 w-full animate-pulse rounded-full bg-linen" />
          </div>
        ))}
      </div>

      {/* Dönen Kısa Tekstil İpucu */}
      <div className="glass-card rounded-2xl border border-white/80 p-4">
        <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-coral">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.85} />
          <span>Tekstil İpucu</span>
        </div>
        <div className="mt-1.5 min-h-[48px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={tipIndex}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.3 }}
              className="text-xs leading-relaxed text-ink-muted"
            >
              {TEXTILE_LOADING_TIPS[tipIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
