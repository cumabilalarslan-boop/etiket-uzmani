"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  ExternalLink,
  Globe,
  RotateCcw,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP } from "@/data/categories";
import { triggerHaptic } from "@/lib/haptics";
import type { GarmentCategoryId, LabelAnalysisResult } from "@/types/analysis";
import { ScoreHeroCard } from "./ScoreHeroCard";
import { PriceValueCard } from "./PriceValueCard";
import { FiberBarChart, getFiberColor } from "./FiberBarChart";
import { MetricsGrid } from "./MetricsGrid";
import { CareTranslatorCard } from "./CareTranslatorCard";
import { StoryShareTrigger } from "./StoryShareCard";
import { DisclaimerCard } from "@/components/legal/DisclaimerCard";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";

interface AnalysisResultViewProps {
  analysis: LabelAnalysisResult;
  category: GarmentCategoryId;
  customTitle?: string;
  sourceUrl?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onScanAnother?: () => void;
  extraActions?: ReactNode;
}

const METRIC_TITLES = [
  { key: "breathability", title: "Nefes Alabilirlik" },
  { key: "pilling_risk", title: "Tüylenme Direnci" },
  { key: "shrinkage_risk", title: "Çekme Koruması" },
  { key: "care_ease", title: "Bakım Kolaylığı" },
] as const;

export function AnalysisResultView({
  analysis,
  category,
  customTitle,
  sourceUrl,
  isFavorite = false,
  onToggleFavorite,
  onScanAnother,
  extraActions,
}: AnalysisResultViewProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const categoryLabel = CATEGORY_MAP[category]?.label ?? "Diğer";

  return (
    <div className="space-y-3.5">
      {onScanAnother && (
        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            onScanAnother();
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3 py-1.5 text-xs font-bold text-ink shadow-2xs transition hover:bg-cream active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Geri Dön</span>
        </button>
      )}

      {/* Online ürün linkinden analiz edildiyse kaynak şeridi */}
      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-card flex items-center justify-between gap-2 rounded-2xl border border-white/80 px-3.5 py-2.5 text-xs font-medium text-ink transition hover:border-sage/45"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Globe className="h-3.5 w-3.5 shrink-0 text-denim" strokeWidth={1.85} />
            <span className="truncate">
              {analysis.source_product_title || customTitle || sourceUrl}
            </span>
          </span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-subtle" strokeWidth={1.85} />
        </a>
      )}

      {/* 1. ÜST ALAN (HERO): Skor + Karar Rozeti + Tek Cümlelik Özet */}
      <ScoreHeroCard
        score={analysis.overall_score}
        verdict={analysis.verdict}
        headline={analysis.headline}
        category={category}
        detectedLanguage={analysis.detected_language}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />

      {/* 1b. FİYAT / KALİTE DEDEKTÖRÜ (Fiyat girildiyse veya linkten okunduysa) */}
      <PriceValueCard evaluation={analysis.price_evaluation} />

      {/* 2. ORTA ALAN: Kompakt Lif Çubuğu + 4 Pratik Metrik */}
      <FiberBarChart fibers={analysis.fibers} compact />
      <MetricsGrid metrics={analysis.metrics} showDetails={false} />

      {/* 3. DETAY ALANI (AKORDEON — varsayılan kapalı) */}
      <section className="glass-card overflow-hidden rounded-[24px] border border-white/80 shadow-[0_2px_10px_rgba(26,26,26,0.04)]">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(12);
            setDetailsOpen((prev) => !prev);
          }}
          aria-expanded={detailsOpen}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-cream/50"
        >
          <div className="flex min-w-0 items-center gap-3">
            <EngineerAvatar size="sm" showVerified />
            <div className="min-w-0">
              <p className="font-serif text-sm font-semibold text-ink">
                {APP_CONFIG.expert.analysisLabel}
              </p>
              <p className="truncate text-[11px] text-ink-muted">
                {APP_CONFIG.expert.fullName} · {APP_CONFIG.expert.title} yorumu
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-4.5 w-4.5 shrink-0 text-ink-subtle transition-transform duration-200 ${
              detailsOpen ? "rotate-180 text-sage" : ""
            }`}
            strokeWidth={1.9}
          />
        </button>

        <AnimatePresence initial={false}>
          {detailsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: "easeInOut" }}
              className="overflow-hidden border-t border-border-soft"
            >
              <div className="space-y-4 px-5 py-4">
                {/* Zeynep'in Analizi (Tekstil Mühendisi Yorumu) */}
                {analysis.engineer_comment && (
                  <div className="rounded-2xl bg-sage-soft/55 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-sage">
                        {APP_CONFIG.expert.analysisLabel} ({categoryLabel})
                      </p>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink">
                      {analysis.engineer_comment}
                    </p>
                    <p className="mt-2 text-[10px] font-medium text-ink-subtle">
                      — {APP_CONFIG.expert.signatureLine}
                    </p>
                  </div>
                )}

                {/* Teknik Lif Açıklamaları */}
                {analysis.fibers.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle">
                      Lif Teknik Notları
                    </p>
                    <ul className="space-y-2">
                      {analysis.fibers.map((fiber, idx) => (
                        <li
                          key={`${fiber.name}-${idx}`}
                          className="rounded-xl bg-cream/85 px-3 py-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2 font-semibold text-ink">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: getFiberColor(fiber.type, idx) }}
                            />
                            <span>
                              %{fiber.percentage} {fiber.name} ({fiber.type})
                            </span>
                          </div>
                          <p className="mt-1 leading-relaxed text-ink-muted">
                            {fiber.short_note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Metrik Detay Açıklamaları */}
                <div className="space-y-2">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-ink-subtle">
                    Metrik Açıklamaları
                  </p>
                  <ul className="space-y-1.5">
                    {METRIC_TITLES.map((item) => {
                      const m = analysis.metrics[item.key];
                      if (!m?.detail) return null;
                      return (
                        <li
                          key={item.key}
                          className="text-xs leading-relaxed text-ink-muted"
                        >
                          <strong className="font-semibold text-ink">
                            {item.title}:
                          </strong>{" "}
                          {m.detail}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 4. AKILLI MAKİNE AYARI & YIKAMA TERCÜMANI */}
      <CareTranslatorCard
        instructions={analysis.care_instructions}
        machineSetting={analysis.machine_setting}
      />

      {/* 5. PAYLAŞIM & YENİ TARAMA */}
      <div className="space-y-2.5 pt-1">
        <StoryShareTrigger
          analysis={analysis}
          category={category}
          customTitle={customTitle}
        />

        {onScanAnother && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onScanAnother();
            }}
            className="glass-card flex w-full items-center justify-center gap-2 rounded-2xl border border-white/80 px-4 py-3.5 text-sm font-semibold text-ink transition hover:border-sage/45 active:scale-[0.99]"
          >
            <RotateCcw className="h-4 w-4 text-sage" strokeWidth={1.9} />
            <span>Yeni Bir Ürün Analiz Et</span>
          </button>
        )}

        {extraActions}
      </div>

      {/* 6. YASAL UYARI & SORUMLULUK REDDİ */}
      <DisclaimerCard variant="compact" />
    </div>
  );
}
