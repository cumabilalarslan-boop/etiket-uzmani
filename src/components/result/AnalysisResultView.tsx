"use client";

import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { CATEGORY_MAP } from "@/data/categories";
import type { GarmentCategoryId, LabelAnalysisResult } from "@/types/analysis";
import { ScoreHeroCard } from "./ScoreHeroCard";
import { FiberBarChart } from "./FiberBarChart";
import { MetricsGrid } from "./MetricsGrid";
import { EngineerNoteCard } from "./EngineerNoteCard";
import { CareTranslatorCard } from "./CareTranslatorCard";
import { StoryShareTrigger } from "./StoryShareCard";

interface AnalysisResultViewProps {
  analysis: LabelAnalysisResult;
  category: GarmentCategoryId;
  customTitle?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onScanAnother?: () => void;
  /** İsteğe bağlı ek alt aksiyonlar (örn. Geçmiş ekranında silme butonu) */
  extraActions?: ReactNode;
}

export function AnalysisResultView({
  analysis,
  category,
  customTitle,
  isFavorite = false,
  onToggleFavorite,
  onScanAnother,
  extraActions,
}: AnalysisResultViewProps) {
  const categoryLabel = CATEGORY_MAP[category]?.label ?? "Diğer";

  return (
    <div className="space-y-4">
      <ScoreHeroCard
        score={analysis.overall_score}
        verdict={analysis.verdict}
        headline={analysis.headline}
        category={category}
        detectedLanguage={analysis.detected_language}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />

      <FiberBarChart fibers={analysis.fibers} />

      <MetricsGrid metrics={analysis.metrics} />

      <EngineerNoteCard
        comment={analysis.engineer_comment}
        categoryLabel={categoryLabel}
      />

      <CareTranslatorCard instructions={analysis.care_instructions} />

      {/* Viral paylaşım + yeni tarama aksiyonları */}
      <div className="space-y-2.5 pt-1">
        <StoryShareTrigger
          analysis={analysis}
          category={category}
          customTitle={customTitle}
        />

        {onScanAnother && (
          <button
            type="button"
            onClick={onScanAnother}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border-soft bg-surface px-4 py-3.5 text-sm font-semibold text-ink transition hover:border-sage/40 hover:bg-sage-soft/35 active:scale-[0.99]"
          >
            <RotateCcw className="h-4 w-4 text-sage" />
            <span>Yeni Bir Etiket Tara</span>
          </button>
        )}

        {extraActions}
      </div>
    </div>
  );
}
