"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  RefreshCw,
  Settings2,
  Thermometer,
  WashingMachine,
  Wind,
} from "lucide-react";
import type { MachineSetting } from "@/types/analysis";

interface CareTranslatorCardProps {
  instructions: string[];
  machineSetting?: MachineSetting | null;
}

const WARNING_PATTERN =
  /(kesinlikle|atma|atmayın|kullanma|kullanmayın|yapma|yapmayın|yasak|sakın|ütülerken dikkat|ütüleme|sıkma)/i;

export function CareTranslatorCard({
  instructions,
  machineSetting,
}: CareTranslatorCardProps) {
  const hasInstructions = Boolean(instructions && instructions.length > 0);
  const hasMachineSetting = Boolean(
    machineSetting &&
      (machineSetting.program ||
        machineSetting.temperature ||
        machineSetting.spin ||
        machineSetting.drying)
  );

  if (!hasInstructions && !hasMachineSetting) return null;

  const settingTiles = machineSetting
    ? [
        {
          label: "Program",
          value: machineSetting.program,
          Icon: Settings2,
        },
        {
          label: "Sıcaklık",
          value: machineSetting.temperature,
          Icon: Thermometer,
        },
        {
          label: "Devir",
          value: machineSetting.spin,
          Icon: RefreshCw,
        },
        {
          label: "Kurutma",
          value: machineSetting.drying,
          Icon: Wind,
        },
      ]
    : [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card rounded-[24px] border border-white/80 p-5 shadow-[0_2px_10px_rgba(26,26,26,0.04)]"
    >
      <div className="flex items-center gap-2">
        <WashingMachine className="h-4.5 w-4.5 text-sage" strokeWidth={1.85} />
        <h3 className="font-serif text-base font-semibold text-ink">
          Yıkama & Bakım Tercümanı
        </h3>
      </div>

      {/* Önerilen Akıllı Çamaşır Makinesi Ayarı */}
      {hasMachineSetting && (
        <div className="mt-3.5 rounded-2xl border border-sage/20 bg-sage-soft/55 p-3.5">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-sage">
            Önerilen Makine Ayarı
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {settingTiles.map(({ label, value, Icon }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-xl border border-white/80 bg-white/95 px-2.5 py-2"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sage-soft text-sage">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <p className="text-[9.5px] font-semibold uppercase tracking-wider text-ink-subtle">
                    {label}
                  </p>
                  <p className="truncate text-xs font-bold text-ink">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasInstructions && (
        <>
          <p className="mt-3.5 text-xs text-ink-muted">
            Etiketteki bakım sembollerinin sade Türkçe özeti
          </p>
          <ul className="mt-2.5 space-y-2">
            {instructions.map((text, idx) => {
              const isWarning = WARNING_PATTERN.test(text);
              return (
                <li
                  key={`${idx}-${text.slice(0, 16)}`}
                  className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-xs leading-relaxed ${
                    isWarning ? "bg-amber-soft/75 text-ink" : "bg-cream text-ink"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      isWarning
                        ? "bg-amber/20 text-amber"
                        : "bg-sage-soft text-sage"
                    }`}
                  >
                    {isWarning ? (
                      <AlertTriangle className="h-3 w-3" strokeWidth={2} />
                    ) : (
                      <Check className="h-3 w-3" strokeWidth={2} />
                    )}
                  </span>
                  <span className="font-medium">{text}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </motion.section>
  );
}
