"use client";

import { motion } from "framer-motion";
import { Wind, Sparkles, Maximize2, Shirt } from "lucide-react";
import type { ConsumerMetric, LabelAnalysisMetrics } from "@/types/analysis";

interface MetricsGridProps {
  metrics: LabelAnalysisMetrics;
}

interface MetricDefinition {
  key: keyof LabelAnalysisMetrics;
  title: string;
  icon: typeof Wind;
}

const METRIC_DEFS: MetricDefinition[] = [
  { key: "breathability", title: "Nefes Alabilirlik / Terletme", icon: Wind },
  { key: "pilling_risk", title: "Tüylenme (Boncuklanma) Direnci", icon: Sparkles },
  { key: "shrinkage_risk", title: "Çekme & Form Koruma", icon: Maximize2 },
  { key: "care_ease", title: "Bakım & Ütü Kolaylığı", icon: Shirt },
];

function getScoreTone(score: number): { bar: string; text: string } {
  if (score >= 4) {
    return { bar: "bg-emerald-brand", text: "text-emerald-brand" };
  }
  if (score === 3) {
    return { bar: "bg-amber", text: "text-amber" };
  }
  return { bar: "bg-terracotta", text: "text-terracotta" };
}

function MetricRow({
  title,
  icon: Icon,
  metric,
}: {
  title: string;
  icon: typeof Wind;
  metric: ConsumerMetric;
}) {
  const score = Math.min(5, Math.max(1, Math.round(metric.score)));
  const tone = getScoreTone(score);

  return (
    <div className="rounded-2xl border border-border-soft/80 bg-cream/65 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-surface text-sage border border-border-soft">
            <Icon className="h-3.5 w-3.5" />
          </div>
          <span className="truncate text-xs font-semibold text-ink">{title}</span>
        </div>
        <span className={`shrink-0 text-xs font-bold ${tone.text}`}>
          {metric.label} · {score}/5
        </span>
      </div>

      {/* 5 segmentli seviye barı */}
      <div className="mt-2.5 grid grid-cols-5 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              step <= score ? tone.bar : "bg-border-soft"
            }`}
          />
        ))}
      </div>

      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{metric.detail}</p>
    </div>
  );
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.14 }}
      className="rounded-[24px] border border-border-soft bg-surface p-5 shadow-[0_1px_4px_rgba(26,26,26,0.03)]"
    >
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="font-serif text-base font-semibold text-ink">
          4 Pratik Tüketici Metriği
        </h3>
        <span className="text-[11px] font-medium text-ink-subtle">5 = En İyi</span>
      </div>

      <div className="space-y-2.5">
        {METRIC_DEFS.map((def) => {
          const metric = metrics[def.key];
          if (!metric) return null;
          return (
            <MetricRow
              key={def.key}
              title={def.title}
              icon={def.icon}
              metric={metric}
            />
          );
        })}
      </div>
    </motion.section>
  );
}
