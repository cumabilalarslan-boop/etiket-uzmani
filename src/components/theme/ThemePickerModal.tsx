"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Palette, Sparkles, X } from "lucide-react";
import { STUDIO_THEMES, useStudioTheme } from "./ThemeContext";

export function ThemePickerModal() {
  const { themeId, setThemeId, isThemePickerOpen, closeThemePicker } =
    useStudioTheme();

  return (
    <AnimatePresence>
      {isThemePickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Atölye Fon Teması Seçimi"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeThemePicker}
            className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-t-[28px] border border-border-soft bg-cream shadow-2xl sm:rounded-[28px]"
          >
            <div className="flex items-center justify-between border-b border-border-soft px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral-soft text-coral">
                  <Palette className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-serif text-base font-semibold text-ink">
                    Atölye Fon Teması
                  </h2>
                  <p className="text-[11px] text-ink-subtle">
                    Seçiminiz Story paylaşım kartına da yansır
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeThemePicker}
                aria-label="Kapat"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-linen text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 pb-safe">
              {STUDIO_THEMES.map((option) => {
                const isSelected = option.id === themeId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setThemeId(option.id);
                      closeThemePicker();
                    }}
                    className={`group relative overflow-hidden rounded-2xl border text-left transition active:scale-[0.98] ${
                      isSelected
                        ? "border-coral ring-2 ring-coral/35 shadow-sm"
                        : "border-border-soft hover:border-sage/50"
                    }`}
                  >
                    {/* Tema görsel önizlemesi */}
                    <div
                      className="relative h-24 w-full overflow-hidden"
                      style={
                        option.previewImage
                          ? {
                              backgroundImage: `url(${option.previewImage})`,
                              backgroundSize: "cover",
                              backgroundPosition: "center",
                            }
                          : {
                              background:
                                "linear-gradient(135deg, #FAF7F2 0%, #EFE9DF 100%)",
                            }
                      }
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

                      {option.badge && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#B63345] px-2 py-0.5 text-[9.5px] font-bold text-white shadow-xs">
                          <Sparkles className="h-2.5 w-2.5" />
                          <span>{option.badge}</span>
                        </span>
                      )}

                      {isSelected && (
                        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-coral text-white shadow-sm">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}

                      <div className="absolute bottom-2 left-2 flex items-center gap-1">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/80 shadow-xs"
                          style={{ backgroundColor: option.swatchPrimary }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/80 shadow-xs"
                          style={{ backgroundColor: option.swatchAccent }}
                        />
                      </div>
                    </div>

                    <div className="bg-surface p-2.5">
                      <p className="font-serif text-sm font-semibold text-ink">
                        {option.label}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-ink-muted">
                        {option.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
