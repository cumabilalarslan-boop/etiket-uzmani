"use client";

import { motion } from "framer-motion";
import { Wind, Sparkles, Maximize2, Shirt } from "lucide-react";
import type { ConsumerMetric, LabelAnalysisMetrics } from "@/types/analysis";

interface MetricsGridProps {
  metrics: LabelAnalysisMetrics;
  /** Varsayılan false: 3 saniyelik hızlı okuma için yalnızca çubuk + kısa etiket gösterilir */
  showDetails?: boolean;
}

interface MetricDefinition {
  key: keyof LabelAnalysisMetrics;
  title: string;
  icon: typeof Wind;
}

const METRIC_DEFS: MetricDefinition[] = [
  { key: "breathability", title: "Nefes Alabilirlik", icon: Wind },
  { key: "pilling_risk", title: "Tüylenme Direnci", icon: Sparkles },
  { key: "shrinkage_risk", title: "Çekme Koruması", icon: Maximize2 },
  { key: "care_ease", title: "Bakım Kolaylığı", icon: Shirt },
];

function getScoreTone(score: number): { bar: string; text: string; pill: string } {
  if (score >= 4) {
    return {
      bar: "bg-emerald-brand",
      text: "text-emerald-brand",
      pill: "bg-emerald-soft text-emerald-brand",
    };
  }
  if (score === 3) {
    return {
      bar: "bg-amber",
      text: "text-amber",
      pill: "bg-amber-soft text-amber",
    };
  }
  return {
    bar: "bg-terracotta",
    text: "text-terracotta",
    pill: "bg-terracotta-soft text-terracotta",
  };
}

function MetricRow({
  title,
  icon: Icon,
  metric,
  showDetails,
}: {
  title: string;
  icon: typeof Wind;
  metric: ConsumerMetric;
  showDetails: boolean;
}) {
  const score = Math.min(5, Math.max(1, Math.round(metric.score)));
  const tone = getScoreTone(score);
  const pct = (score / 5) * 100;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="h-4 w-4 shrink-0 text-sage" strokeWidth={1.75} />
          <span className="truncate text-xs font-semibold text-ink">{title}</span>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${tone.pill}`}
        >
          {metric.label} · {score}/5
        </span>
      </div>

      {/* Sade pürüzsüz ilerleme çubuğu */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-linen">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={`h-full rounded-full ${tone.bar}`}
        />
      </div>

      {showDetails && metric.detail && (
        <p className="pt-0.5 text-xs leading-relaxed text-ink-muted">{metric.detail}</p>
      )}
    </div>
  );
}

export function MetricsGrid({ metrics, showDetails = false }: MetricsGridProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card rounded-[24px] border border-white/80 p-5 shadow-[0_2px_10px_rgba(26,26,26,0.04)]"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-serif text-base font-semibold text-ink">
          4 Pratik Metrik
        </h3>
        <span className="text-[10.5px] font-semibold text-ink-subtle">5 = En İyi</span>
      </div>

      <div className="space-y-3.5">
        {METRIC_DEFS.map((def) => {
          const metric = metrics[def.key];
          if (!metric) return null;
          return (
            <MetricRow
              key={def.key}
              title={def.title}
              icon={def.icon}
              metric={metric}
              showDetails={showDetails}
            />
          );
        })}
      </div>
    </motion.section>
  );
}
