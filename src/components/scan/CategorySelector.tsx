"use client";

import { Check } from "lucide-react";
import { GARMENT_CATEGORIES } from "@/data/categories";
import type { GarmentCategoryId } from "@/types/analysis";

interface CategorySelectorProps {
  value: GarmentCategoryId;
  onChange: (category: GarmentCategoryId) => void;
  compact?: boolean;
}

export function CategorySelector({
  value,
  onChange,
  compact = false,
}: CategorySelectorProps) {
  const active = GARMENT_CATEGORIES.find((c) => c.id === value);

  return (
    <section className="space-y-2.5" aria-label="Ürün kategorisi seçimi">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.13em] text-ink-subtle">
          {compact ? "Ürün Kategorisi (Değiştirebilirsiniz)" : "1. Ürün Kategorisi Seçin"}
        </h2>
        {active && (
          <span className="text-[11px] font-semibold text-sage">
            {active.shortLabel}
          </span>
        )}
      </div>

      <div
        className={
          compact
            ? "flex gap-1.5 overflow-x-auto pb-1 no-scrollbar"
            : "flex flex-wrap gap-2"
        }
      >
        {GARMENT_CATEGORIES.map((category) => {
          const isSelected = category.id === value;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onChange(category.id)}
              aria-pressed={isSelected}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border font-semibold transition active:scale-95 ${
                compact ? "px-3 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs"
              } ${
                isSelected
                  ? "border-sage bg-sage text-cream shadow-xs"
                  : "border-border-soft bg-surface text-ink hover:border-sage/45"
              }`}
            >
              {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
              <span>{category.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {!compact && active && (
        <p className="text-[11px] leading-relaxed text-ink-muted">
          <span className="font-semibold text-ink">Bağlam:</span> {active.description}. Puanlama bu
          ürün türüne göre yapılır.
        </p>
      )}
    </section>
  );
}
