"use client";

import { Check } from "lucide-react";
import { GARMENT_CATEGORIES } from "@/data/categories";
import type { GarmentCategoryId } from "@/types/analysis";

interface CategorySelectorProps {
  value: GarmentCategoryId;
  onChange: (category: GarmentCategoryId) => void;
  compact?: boolean;
}

const CATEGORY_SWATCH: Record<GarmentCategoryId, string> = {
  tshirt_shirt: "#1D5B4C",
  knitwear: "#D95338",
  pants_jeans: "#25446E",
  coat_jacket: "#7A3E48",
  activewear: "#D48A1E",
  underwear_sleepwear: "#C45D7B",
  baby_kids: "#2A8C82",
  other: "#55524B",
};

export function CategorySelector({
  value,
  onChange,
  compact = false,
}: CategorySelectorProps) {
  const active = GARMENT_CATEGORIES.find((c) => c.id === value);

  return (
    <section
      className="glass-card space-y-2.5 rounded-[24px] border border-white/75 p-4 shadow-[0_6px_24px_-12px_rgba(22,39,34,0.25)]"
      aria-label="Ürün kategorisi seçimi"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.13em] text-denim">
          {compact ? "Ürün Kategorisi" : "1. Ürün Kategorisi Seçin"}
        </h2>
        {active && (
          <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-[11px] font-bold text-sage">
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
          const swatch = CATEGORY_SWATCH[category.id] ?? "#1D5B4C";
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
                  ? "border-transparent bg-sage text-white shadow-sm"
                  : "border-border-soft bg-white/95 text-ink hover:border-sage/50"
              }`}
            >
              {isSelected ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-[#F5C16C]" />
              ) : (
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: swatch }}
                />
              )}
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
