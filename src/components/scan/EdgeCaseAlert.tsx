"use client";

import { motion } from "framer-motion";
import { AlertCircle, Camera, ShieldCheck } from "lucide-react";

interface EdgeCaseAlertProps {
  message: string;
  previewDataUrl?: string | null;
  onRetry: () => void;
}

export function EdgeCaseAlert({
  message,
  previewDataUrl,
  onRetry,
}: EdgeCaseAlertProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-[28px] border border-amber/35 bg-surface shadow-xs"
      role="alert"
    >
      {previewDataUrl && (
        <div className="relative h-40 w-full overflow-hidden bg-linen">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewDataUrl}
            alt="Okunamayan etiket fotoğrafı"
            className="h-full w-full object-cover opacity-55 grayscale-[35%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
        </div>
      )}

      <div className="space-y-4 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-soft text-amber">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-semibold text-ink">
              Etiket Analiz Edilemedi
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">{message}</p>
          </div>
        </div>

        {/* Hak korunma güvencesi */}
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-soft/75 px-3.5 py-2.5 text-xs font-semibold text-emerald-brand">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Tarama hakkınızdan düşülmedi. Rahatça tekrar deneyebilirsiniz.</span>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage px-4 py-3.5 text-sm font-semibold text-cream shadow-xs transition hover:bg-sage-dark active:scale-[0.99]"
        >
          <Camera className="h-4 w-4" />
          <span>Daha Net Tekrar Çek</span>
        </button>
      </div>
    </motion.section>
  );
}
