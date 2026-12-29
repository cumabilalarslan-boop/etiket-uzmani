"use client";

import { useEffect, useState } from "react";
import { Baby, Droplets, Feather, Shirt, SlidersHorizontal } from "lucide-react";
import {
  SENSITIVITIES_STORAGE_KEY,
  USER_SENSITIVITIES,
  VALID_SENSITIVITY_IDS,
} from "@/data/sensitivities";
import { triggerHaptic } from "@/lib/haptics";
import type { UserSensitivityId } from "@/types/analysis";

const SENSITIVITY_ICONS: Record<UserSensitivityId, typeof Feather> = {
  sensitive_skin: Feather,
  sweat_prone: Droplets,
  no_iron: Shirt,
  baby_kids: Baby,
};

export function useSensitivities() {
  const [selected, setSelected] = useState<UserSensitivityId[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SENSITIVITIES_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const validSet = new Set<string>(VALID_SENSITIVITY_IDS);
        const filtered = parsed.filter(
          (id): id is UserSensitivityId => typeof id === "string" && validSet.has(id)
        );
        setSelected(filtered);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleSensitivity = (id: UserSensitivityId) => {
    triggerHaptic(10);
    setSelected((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(SENSITIVITIES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return { selected, toggleSensitivity };
}

interface SensitivityChipsProps {
  selected: UserSensitivityId[];
  onToggle: (id: UserSensitivityId) => void;
}

export function SensitivityChips({ selected, onToggle }: SensitivityChipsProps) {
  return (
    <section className="space-y-2" aria-label="Cilt ve kullanım hassasiyeti profili">
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-sage" strokeWidth={1.85} />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
            Kişisel Hassasiyetler
          </h2>
        </div>
        <span className="text-[10.5px] font-medium text-ink-muted">
          {selected.length > 0 ? `${selected.length} aktif · Analize dahil` : "Opsiyonel"}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {USER_SENSITIVITIES.map((option) => {
          const active = selected.includes(option.id);
          const Icon = SENSITIVITY_ICONS[option.id];
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onToggle(option.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition active:scale-95 ${
                active
                  ? "border-sage bg-sage text-white shadow-xs"
                  : "border-white/80 bg-white/85 text-ink-muted hover:border-sage/40 hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
