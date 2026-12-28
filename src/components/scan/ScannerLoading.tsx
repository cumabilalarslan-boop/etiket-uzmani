"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { TEXTILE_LOADING_TIPS } from "@/data/textileTips";

interface ScannerLoadingProps {
  previewDataUrl: string;
  categoryLabel: string;
}

const SCAN_STAGES = [
  "Etiket metni ve semboller okunuyor...",
  "Lif karışımı ve kategori uyumu hesaplanıyor...",
  "Tekstil Mühendisi yorumu hazırlanıyor...",
];

export function ScannerLoading({ previewDataUrl, categoryLabel }: ScannerLoadingProps) {
  const [tipIndex, setTipIndex] = useState(() =>
    Math.floor(Math.random() * TEXTILE_LOADING_TIPS.length)
  );
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const tipTimer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % TEXTILE_LOADING_TIPS.length);
    }, 3600);

    const stageTimer = setInterval(() => {
      setStageIndex((prev) => (prev + 1 < SCAN_STAGES.length ? prev + 1 : prev));
    }, 1600);

    return () => {
      clearInterval(tipTimer);
      clearInterval(stageTimer);
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
      aria-live="polite"
    >
      {/* Tarama Efekti Alanı */}
      <div className="relative overflow-hidden rounded-[28px] border border-sage/30 bg-ink shadow-md">
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewDataUrl}
            alt="Analiz edilen etiket"
            className="h-full w-full object-cover opacity-80"
          />

          {/* Koyu optik filtre */}
          <div className="absolute inset-0 bg-gradient-to-b from-ink/35 via-transparent to-ink/55" />

          {/* Köşe tarayıcı çizgileri */}
          <div className="pointer-events-none absolute left-5 top-5 h-7 w-7 rounded-tl-xl border-l-[3px] border-t-[3px] border-cream/90" />
          <div className="pointer-events-none absolute right-5 top-5 h-7 w-7 rounded-tr-xl border-r-[3px] border-t-[3px] border-cream/90" />
          <div className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 rounded-bl-xl border-b-[3px] border-l-[3px] border-cream/90" />
          <div className="pointer-events-none absolute bottom-5 right-5 h-7 w-7 rounded-br-xl border-b-[3px] border-r-[3px] border-cream/90" />

          {/* Hareketli Tarama Lazeri */}
          <div className="pointer-events-none absolute inset-x-4 inset-y-4 overflow-hidden">
            <div className="animate-scan-beam h-full w-full">
              <div className="h-[3px] w-full rounded-full bg-emerald-300 shadow-[0_0_18px_4px_rgba(110,231,183,0.75)]" />
              <div className="h-10 w-full bg-gradient-to-b from-emerald-300/25 to-transparent" />
            </div>
          </div>

          {/* Alt Durum Rozeti */}
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 rounded-2xl bg-ink/75 px-3.5 py-2.5 text-cream backdrop-blur-md">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-300" />
              <span className="truncate text-xs font-medium">
                {SCAN_STAGES[stageIndex]}
              </span>
            </div>
            <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold">
              {categoryLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Dönen Tekstil Mühendisliği İpucu */}
      <div className="rounded-2xl border border-border-soft bg-surface p-4 shadow-xs">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-sage">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Tekstil Laboratuvarı İpucu</span>
        </div>
        <div className="mt-2 min-h-[60px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={tipIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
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
