"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toBlob, toPng } from "html-to-image";
import {
  Check,
  Download,
  Instagram,
  Loader2,
  Share2,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP } from "@/data/categories";
import type {
  FiberTypeTR,
  GarmentCategoryId,
  LabelAnalysisResult,
  VerdictLabel,
} from "@/types/analysis";

interface StoryShareTriggerProps {
  analysis: LabelAnalysisResult;
  category: GarmentCategoryId;
  customTitle?: string;
}

const VERDICT_STORY_COLORS: Record<
  VerdictLabel,
  { accent: string; pillBg: string; pillText: string }
> = {
  Alınabilir: {
    accent: "#3F7D58",
    pillBg: "#E8F4EC",
    pillText: "#2F6444",
  },
  "Dikkatli Ol": {
    accent: "#C88A2E",
    pillBg: "#FBF3E4",
    pillText: "#9E6A1C",
  },
  "Uzak Dur": {
    accent: "#C4533D",
    pillBg: "#FCECE8",
    pillText: "#A33E2B",
  },
};

const FIBER_HEX_COLORS: Record<FiberTypeTR, string[]> = {
  Doğal: ["#4A6B5D", "#6C8E7D", "#8BA99A"],
  "Yarı Sentetik": ["#5E8194", "#7E9FB0", "#9EB9C7"],
  Sentetik: ["#C88A2E", "#C4533D", "#A96E4B"],
};

function getStoryFiberColor(type: FiberTypeTR, idx: number): string {
  const arr = FIBER_HEX_COLORS[type] ?? FIBER_HEX_COLORS.Sentetik;
  return arr[idx % arr.length] ?? "#4A6B5D";
}

function slugifyFileName(text: string): string {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 32);
}

/**
 * 9:16 Instagram Story (1080x1920 çıktısı veren 360x640 tabanlı) paylaşım şablonu.
 * html-to-image uyumluluğu için tüm kritik renkler doğrudan hex değerleriyle tanımlanmıştır.
 */
function StoryCanvas({
  analysis,
  category,
  customTitle,
}: {
  analysis: LabelAnalysisResult;
  category: GarmentCategoryId;
  customTitle?: string;
}) {
  const categoryLabel = CATEGORY_MAP[category]?.label ?? "Kıyafet Analizi";
  const palette =
    VERDICT_STORY_COLORS[analysis.verdict] ?? VERDICT_STORY_COLORS["Dikkatli Ol"];
  const clampedScore = Math.min(10, Math.max(1, analysis.overall_score));
  const scoreDisplay = Number.isInteger(clampedScore)
    ? String(clampedScore)
    : clampedScore.toFixed(1);

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clampedScore / 10);

  const topFibers = analysis.fibers.slice(0, 4);
  const totalPct =
    topFibers.reduce((sum, f) => sum + (f.percentage || 0), 0) || 100;

  const summaryText =
    analysis.story_summary?.trim() ||
    analysis.engineer_comment?.trim() ||
    analysis.headline;

  return (
    <div
      style={{
        width: 360,
        height: 640,
        backgroundColor: "#FAFAF8",
        color: "#1A1A1A",
        fontFamily: "var(--font-jakarta), system-ui, -apple-system, sans-serif",
      }}
      className="relative flex flex-col justify-between overflow-hidden rounded-[24px] p-6 select-none"
    >
      {/* Üst ince editoryal vurgu şeridi */}
      <div
        style={{
          background: "linear-gradient(90deg, #1D5B4C 0%, #D95338 55%, #E09F3E 100%)",
        }}
        className="absolute inset-x-0 top-0 h-2.5"
      />

      {/* Üst Başlık */}
      <div className="pt-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            style={{ backgroundColor: "#D95338", color: "#FFFFFF" }}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold"
          >
            {APP_CONFIG.monogram}
          </div>
          <div className="leading-tight">
            <div
              style={{
                fontFamily: "var(--font-fraunces), Georgia, serif",
                color: "#171614",
              }}
              className="text-[15px] font-semibold"
            >
              {APP_CONFIG.name}
            </div>
            <div
              style={{ color: "#25446E" }}
              className="text-[9px] font-bold uppercase tracking-[0.14em]"
            >
              Tekstil Analiz Raporu
            </div>
          </div>
        </div>

        <span
          style={{
            backgroundColor: "#FFFFFF",
            borderColor: "#E7E4DD",
            color: "#1A1A1A",
          }}
          className="rounded-full border px-2.5 py-1 text-[10px] font-semibold"
        >
          {categoryLabel}
        </span>
      </div>

      {/* Ana Skor & Başlık Kartı */}
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderColor: "#E7E4DD",
        }}
        className="rounded-[22px] border p-4 shadow-xs"
      >
        {customTitle && (
          <p
            style={{ color: "#8C8982" }}
            className="mb-2 truncate text-[10px] font-semibold uppercase tracking-wider"
          >
            {customTitle}
          </p>
        )}

        <div className="flex items-center gap-4">
          <div className="relative flex h-[88px] w-[88px] shrink-0 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="#ECE9E2"
                strokeWidth="7"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke={palette.accent}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                style={{
                  fontFamily: "var(--font-fraunces), Georgia, serif",
                  color: "#1A1A1A",
                }}
                className="text-[24px] font-semibold leading-none"
              >
                {scoreDisplay}
              </span>
              <span style={{ color: "#8C8982" }} className="text-[10px] font-medium">
                / 10
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <span
              style={{
                backgroundColor: palette.pillBg,
                color: palette.pillText,
              }}
              className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold"
            >
              {analysis.verdict}
            </span>
            <h3
              style={{
                fontFamily: "var(--font-fraunces), Georgia, serif",
                color: "#1A1A1A",
              }}
              className="text-[16px] font-semibold leading-snug"
            >
              {analysis.headline}
            </h3>
          </div>
        </div>
      </div>

      {/* Kumaş Lif Dağılımı */}
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderColor: "#E7E4DD",
        }}
        className="rounded-[20px] border p-4"
      >
        <div
          style={{ color: "#8C8982" }}
          className="text-[10px] font-semibold uppercase tracking-[0.12em]"
        >
          Kumaş İçeriği
        </div>

        <div
          style={{ backgroundColor: "#F2F0EB" }}
          className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full gap-0.5 p-0.5"
        >
          {topFibers.map((fiber, idx) => (
            <div
              key={`${fiber.name}-${idx}`}
              style={{
                width: `${Math.max(5, (fiber.percentage / totalPct) * 100)}%`,
                backgroundColor: getStoryFiberColor(fiber.type, idx),
              }}
              className="h-full rounded-full"
            />
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {topFibers.map((fiber, idx) => (
            <div
              key={`${fiber.name}-${idx}`}
              style={{
                backgroundColor: "#FAFAF8",
                borderColor: "#E7E4DD",
                color: "#1A1A1A",
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
            >
              <span
                style={{ backgroundColor: getStoryFiberColor(fiber.type, idx) }}
                className="h-2 w-2 rounded-full"
              />
              <span>
                %{fiber.percentage} {fiber.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2 Ana Metrik + 2 Mini Metrik */}
      <div className="grid grid-cols-2 gap-2.5">
        <div
          style={{ backgroundColor: "#FFFFFF", borderColor: "#E7E4DD" }}
          className="rounded-2xl border p-3"
        >
          <div style={{ color: "#8C8982" }} className="text-[10px] font-semibold">
            Nefes Alabilirlik
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span style={{ color: "#1A1A1A" }} className="text-xs font-bold">
              {analysis.metrics.breathability.label}
            </span>
            <span style={{ color: "#4A6B5D" }} className="text-xs font-bold">
              {analysis.metrics.breathability.score}/5
            </span>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                style={{
                  backgroundColor:
                    n <= analysis.metrics.breathability.score
                      ? "#4A6B5D"
                      : "#E7E4DD",
                }}
                className="h-1.5 rounded-full"
              />
            ))}
          </div>
        </div>

        <div
          style={{ backgroundColor: "#FFFFFF", borderColor: "#E7E4DD" }}
          className="rounded-2xl border p-3"
        >
          <div style={{ color: "#8C8982" }} className="text-[10px] font-semibold">
            Tüylenme Direnci
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span style={{ color: "#1A1A1A" }} className="text-xs font-bold">
              {analysis.metrics.pilling_risk.label}
            </span>
            <span style={{ color: "#4A6B5D" }} className="text-xs font-bold">
              {analysis.metrics.pilling_risk.score}/5
            </span>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                style={{
                  backgroundColor:
                    n <= analysis.metrics.pilling_risk.score
                      ? "#4A6B5D"
                      : "#E7E4DD",
                }}
                className="h-1.5 rounded-full"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Story Özet Alıntısı */}
      <div
        style={{ backgroundColor: "#EBF1EE", color: "#2D443A" }}
        className="rounded-2xl px-4 py-3"
      >
        <p className="text-[11.5px] font-medium leading-relaxed">
          &ldquo;{summaryText}&rdquo;
        </p>
      </div>

      {/* Alt Marka İmzası */}
      <div className="flex items-center justify-between pt-1">
        <span
          style={{ color: "#5E5C57" }}
          className="text-[10px] font-medium"
        >
          Etiketi okut, kumaşı tanı
        </span>
        <span
          style={{ color: "#4A6B5D" }}
          className="text-[11px] font-bold tracking-tight"
        >
          {APP_CONFIG.handle}
        </span>
      </div>
    </div>
  );
}

export function StoryShareTrigger({
  analysis,
  category,
  customTitle,
}: StoryShareTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const fileName = `${slugifyFileName(APP_CONFIG.name)}-${slugifyFileName(
    customTitle || analysis.headline || "analiz"
  )}.png`;

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    setStatusNote(null);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 3, // 360x640 -> 1080x1920 Full HD 9:16 Story
        backgroundColor: "#FAFAF8",
      });
      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
      setStatusNote("1080×1920 Story görseli indirildi!");
    } catch {
      setStatusNote("Görsel oluşturulurken bir sorun oluştu. Tekrar deneyin.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeShare = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    setStatusNote(null);
    try {
      const blob = await toBlob(cardRef.current, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: "#FAFAF8",
      });
      if (!blob) {
        throw new Error("PNG oluşturulamadı");
      }

      const file = new File([blob], fileName, { type: "image/png" });
      const canShareFiles =
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] });

      if (canShareFiles) {
        await navigator.share({
          title: `${APP_CONFIG.name} — Kumaş Analizi (${analysis.overall_score}/10)`,
          text: analysis.story_summary || analysis.headline,
          files: [file],
        });
        setStatusNote("Paylaşım menüsü açıldı.");
      } else {
        // Masaüstü veya dosya paylaşımını desteklemeyen tarayıcılarda otomatik indir
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = fileName;
        link.href = url;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        setStatusNote(
          "Tarayıcınız doğrudan Story paylaşımını desteklemiyor — 9:16 PNG indirildi!"
        );
      }
    } catch (err) {
      // Kullanıcı paylaşım penceresini kendisi kapattıysa hata gösterme
      if (err instanceof Error && err.name === "AbortError") {
        setStatusNote(null);
      } else {
        setStatusNote("Paylaşım sırasında sorun oluştu. PNG İndir seçeneğini kullanabilirsiniz.");
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStatusNote(null);
          setIsOpen(true);
        }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage px-4 py-3.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-sage-dark active:scale-[0.99]"
      >
        <Instagram className="h-4.5 w-4.5" />
        <span>Instagram Story&apos;de Paylaş</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-label="Instagram Story paylaşım önizlemesi"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-ink/55 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="relative z-10 flex max-h-[94dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border border-border-soft bg-cream shadow-2xl sm:rounded-[28px]"
            >
              {/* Modal üst bar */}
              <div className="flex items-center justify-between border-b border-border-soft px-5 py-3.5">
                <div>
                  <h2 className="font-serif text-base font-semibold text-ink">
                    Story Kartı Önizleme
                  </h2>
                  <p className="text-[11px] text-ink-subtle">
                    9:16 Dikey · 1080×1920 HD PNG
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Kapat"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-linen text-ink-muted transition hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Kaydırılabilir 9:16 kart önizlemesi */}
              <div className="flex-1 overflow-y-auto bg-linen/80 px-4 py-4">
                <div className="mx-auto flex justify-center">
                  <div className="origin-top scale-[0.78] sm:scale-[0.82] -mb-[135px] sm:-mb-[110px] shadow-xl rounded-[24px]">
                    <StoryCanvas
                      analysis={analysis}
                      category={category}
                      customTitle={customTitle}
                    />
                  </div>
                </div>
              </div>

              {/* iOS Safari & Chrome uyumlu, scale edilmemiş temiz PNG yakalama düğümü */}
              <div
                aria-hidden="true"
                className="pointer-events-none fixed -left-[9999px] top-0"
              >
                <div ref={cardRef}>
                  <StoryCanvas
                    analysis={analysis}
                    category={category}
                    customTitle={customTitle}
                  />
                </div>
              </div>

              {/* Alt paylaşım butonları */}
              <div className="space-y-2.5 border-t border-border-soft bg-surface px-5 py-4 pb-safe">
                {statusNote && (
                  <p className="flex items-center justify-center gap-1.5 text-center text-xs font-medium text-sage">
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>{statusNote}</span>
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    disabled={isExporting}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-sage px-4 py-3 text-xs font-semibold text-cream shadow-xs transition hover:bg-sage-dark active:scale-[0.99] disabled:opacity-60"
                  >
                    {isExporting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                    <span>Story&apos;de Paylaş</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    disabled={isExporting}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-border-soft bg-cream px-4 py-3 text-xs font-semibold text-ink transition hover:border-sage/40 active:scale-[0.99] disabled:opacity-60"
                  >
                    {isExporting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4 text-sage" />
                    )}
                    <span>PNG İndir</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
