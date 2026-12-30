"use client";

import { useEffect, useRef } from "react";
import {
  AlertCircle,
  ClipboardList,
  Globe,
  Link2,
  Sparkles,
  X,
} from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";

interface LinkAnalyzerCardProps {
  url: string;
  onUrlChange: (value: string) => void;
  pastedText: string;
  onPastedTextChange: (value: string) => void;
  showManualPaste: boolean;
  onToggleManualPaste: (show: boolean) => void;
  noticeMessage?: string | null;
  hasCredits: boolean;
  onAnalyze: () => void;
  onNeedCredits: () => void;
}

export function LinkAnalyzerCard({
  url,
  onUrlChange,
  pastedText,
  onPastedTextChange,
  showManualPaste,
  onToggleManualPaste,
  noticeMessage,
  hasCredits,
  onAnalyze,
  onNeedCredits,
}: LinkAnalyzerCardProps) {
  const urlInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!showManualPaste) {
      urlInputRef.current?.focus();
    }
  }, [showManualPaste]);

  useEffect(() => {
    if (showManualPaste && noticeMessage) {
      textareaRef.current?.focus();
    }
  }, [showManualPaste, noticeMessage]);

  const handlePasteFromClipboard = async () => {
    triggerHaptic(10);
    try {
      const text = await navigator.clipboard.readText();
      if (text?.trim()) {
        onUrlChange(text.trim());
      }
    } catch {
      urlInputRef.current?.focus();
    }
  };

  const canSubmit =
    (showManualPaste && pastedText.trim().length >= 5) ||
    url.trim().length >= 6;

  const handleSubmit = () => {
    triggerHaptic(15);
    if (!hasCredits) {
      onNeedCredits();
      return;
    }
    if (!canSubmit) return;
    onAnalyze();
  };

  return (
    <section
      className="glass-card relative overflow-hidden rounded-[28px] border border-sage/35 p-5 shadow-[0_12px_32px_-14px_rgba(22,39,34,0.32)]"
      aria-label="Online ürün linki veya kumaş metni analizi"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#25446E] to-[#1D5B4C] text-white shadow-sm">
          <Globe className="h-6 w-6" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <h2 className="font-serif text-lg font-semibold leading-tight text-ink">
            Online Ürün Linkini Analiz Et
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            İnternetten alacağın kıyafetin linkini yapıştır, satın almadan önce kumaş kalitesini öğren.
          </p>
        </div>
      </div>

      {/* URL Alanı */}
      <div className="mt-4 space-y-2">
        <label
          htmlFor="label-hunter-product-url"
          className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-subtle"
        >
          Mağaza Ürün Linki
        </label>
        <div className="relative">
          <Link2
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sage"
            strokeWidth={2}
          />
          <input
            ref={urlInputRef}
            id="label-hunter-product-url"
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !showManualPaste) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="https://www.magaza.com/urun-linki..."
            className="w-full rounded-2xl border-2 border-sage/35 bg-white py-3.5 pl-10 pr-20 text-xs font-medium text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
          />
          {url ? (
            <button
              type="button"
              onClick={() => onUrlChange("")}
              aria-label="Linki temizle"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle hover:bg-linen hover:text-ink"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handlePasteFromClipboard()}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-sage-soft px-2.5 py-1.5 text-[11px] font-bold text-sage-dark transition hover:bg-sage/20 active:scale-95"
            >
              Yapıştır
            </button>
          )}
        </div>
      </div>

      {/* Mağaza otomatik okumaya kapalıysa dostça yönlendirme */}
      {noticeMessage && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-2xl border border-amber/35 bg-amber-soft/90 px-3.5 py-2.5 text-xs leading-relaxed text-ink"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber" strokeWidth={1.9} />
          <span>{noticeMessage}</span>
        </div>
      )}

      {/* Kumaş Metnini Yapıştır Alternatifi */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            onToggleManualPaste(!showManualPaste);
          }}
          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-sage underline decoration-sage/40 underline-offset-4 transition hover:text-sage-dark"
        >
          <ClipboardList className="h-3.5 w-3.5" strokeWidth={1.85} />
          <span>
            {showManualPaste
              ? "Kumaş metni alanını gizle"
              : "Veya ürün sayfasındaki kumaş metnini doğrudan yapıştır"}
          </span>
        </button>

        {showManualPaste && (
          <div className="mt-2 space-y-1.5">
            <textarea
              ref={textareaRef}
              rows={3}
              value={pastedText}
              onChange={(e) => onPastedTextChange(e.target.value)}
              placeholder="Örn: %65 Pamuk, %30 Polyester, %5 Elastan. 30 derecede hassas yıkama, kurutma makinesinde kurutulmaz..."
              className="w-full resize-none rounded-2xl border border-border-soft bg-white p-3 text-xs leading-relaxed text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
            />
            <p className="text-[10.5px] text-ink-muted">
              İpucu: Uygulama veya web sitesindeki &quot;Ürün Özellikleri / Materyal&quot; kısmını kopyalayıp yapıştırman yeterli.
            </p>
          </div>
        )}
      </div>

      {/* Analiz Butonu */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-coral px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-coral-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" strokeWidth={1.9} />
        <span>
          {showManualPaste && pastedText.trim().length >= 5
            ? "Kumaş Metnini Analiz Et"
            : "Linki Analiz Et"}
        </span>
      </button>
    </section>
  );
}
