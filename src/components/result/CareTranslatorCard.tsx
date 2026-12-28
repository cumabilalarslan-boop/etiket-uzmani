"use client";

import { motion } from "framer-motion";
import { WashingMachine, AlertTriangle, Check } from "lucide-react";

interface CareTranslatorCardProps {
  instructions: string[];
}

const WARNING_PATTERN =
  /(kesinlikle|atma|atmayın|kullanma|kullanmayın|yapma|yapmayın|yasak|sakın|ütülerken dikkat|ütüleme|sıkma)/i;

export function CareTranslatorCard({ instructions }: CareTranslatorCardProps) {
  if (!instructions || instructions.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="rounded-[24px] border border-border-soft bg-surface p-5 shadow-[0_1px_4px_rgba(26,26,26,0.03)]"
    >
      <div className="flex items-center gap-2">
        <WashingMachine className="h-4.5 w-4.5 text-sage" />
        <h3 className="font-serif text-base font-semibold text-ink">
          Yıkama & Bakım Tercümanı
        </h3>
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        Etiketteki ISO bakım sembollerinin günlük Türkçeye çevirisi
      </p>

      <ul className="mt-3.5 space-y-2.5">
        {instructions.map((text, idx) => {
          const isWarning = WARNING_PATTERN.test(text);
          return (
            <li
              key={`${idx}-${text.slice(0, 16)}`}
              className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-xs leading-relaxed ${
                isWarning
                  ? "bg-amber-soft/75 text-ink"
                  : "bg-cream text-ink"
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
                  <AlertTriangle className="h-3 w-3" />
                ) : (
                  <Check className="h-3 w-3" />
                )}
              </span>
              <span className="font-medium">{text}</span>
            </li>
          );
        })}
      </ul>
    </motion.section>
  );
}
