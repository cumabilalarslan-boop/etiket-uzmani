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
}: CategorySelectorProps) {
  const active = GARMENT_CATEGORIES.find((c) => c.id === value);

  return (
    <section
      className="glass-card space-y-2 rounded-[20px] border border-white/75 px-3.5 py-3 shadow-2xs"
      aria-label="Ürün kategorisi seçimi"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-ink-muted">Kategori</span>
        {active && (
          <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10.5px] font-bold text-sage">
            {active.shortLabel}
          </span>
        )}
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        {GARMENT_CATEGORIES.map((category) => {
          const isSelected = category.id === value;
          const swatch = CATEGORY_SWATCH[category.id] ?? "#1D5B4C";
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onChange(category.id)}
              aria-pressed={isSelected}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                isSelected
                  ? "border-transparent bg-sage text-white shadow-xs"
                  : "border-border-soft bg-white/95 text-ink hover:border-sage/50"
              }`}
            >
              {isSelected ? (
                <Check className="h-3 w-3 shrink-0 text-[#F5C16C]" />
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
    </section>
  );
}
