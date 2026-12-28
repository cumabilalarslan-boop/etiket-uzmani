"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Label Hunter UI Error]:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center rounded-[28px] border border-border-soft bg-surface px-6 py-10 text-center shadow-xs">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-soft text-terracotta">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-serif text-lg font-semibold text-ink">
        Beklenmeyen bir sorun oluştu
      </h2>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
        Ekran yüklenirken geçici bir hata meydana geldi. Verileriniz ve tarama haklarınız güvende.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-sage px-5 py-3 text-xs font-semibold text-cream transition hover:bg-sage-dark active:scale-95"
      >
        <RotateCcw className="h-4 w-4" />
        <span>Tekrar Dene</span>
      </button>
    </div>
  );
}
