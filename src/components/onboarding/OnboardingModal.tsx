"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Droplets,
  Link2,
  PlayCircle,
  ScanLine,
  Sparkles,
  WashingMachine,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import { triggerHaptic } from "@/lib/haptics";

const ONBOARDING_STORAGE_KEY = "label_hunter_onboarding_done_v1";

export function openOnboardingTour() {
  try {
    window.dispatchEvent(new Event("label-hunter:open-onboarding"));
  } catch {
    // ignore
  }
}

interface SlideItem {
  badge: string;
  title: string;
  highlights: Array<{ icon: typeof Camera; text: string }>;
  accentBg: string;
  accentText: string;
}

const SLIDES: SlideItem[] = [
  {
    badge: "1 / 3 · Alışveriş",
    title: "3 saniyede kaliteyi gör",
    highlights: [
      { icon: Camera, text: "Etiketi çek → anında puan" },
      { icon: Link2, text: "Ürün linki yapıştır → F/P kararı" },
      { icon: ScanLine, text: "Doğru makine & ütü ayarı" },
    ],
    accentBg: "from-[#164237] to-[#1D5B4C]",
    accentText: "text-[#6EE7B7]",
  },
  {
    badge: "2 / 3 · Evde Bakım",
    title: "Tek fotoğrafla acil çözüm",
    highlights: [
      { icon: Droplets, text: "Leke Acil: kumaşı yakmadan çıkar" },
      { icon: WashingMachine, text: "Çamaşır: birlikte yıkanır mı?" },
      { icon: Sparkles, text: "Seçenek seçmeden fotoğraftan analiz" },
    ],
    accentBg: "from-[#B93F27] to-[#D95338]",
    accentText: "text-[#FDE68A]",
  },
  {
    badge: "3 / 3 · Güvenilir",
    title: "Mühendis doğruluğu, sade dil",
    highlights: [
      {
        icon: CheckCircle2,
        text: `${APP_CONFIG.expert.fullName} · ${APP_CONFIG.expert.title}`,
      },
      { icon: CheckCircle2, text: "Sıfır jargon, net günlük öneriler" },
      { icon: CheckCircle2, text: "Ücretsiz başla, geçmişini sakla" },
    ],
    accentBg: "from-[#1E3A5F] to-[#25446E]",
    accentText: "text-[#93C5FD]",
  },
];

export function OnboardingModal() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const handleOpenManual = () => {
      setStep(0);
      setOpen(true);
    };

    const handleSplashDone = () => {
      if (pathname?.startsWith("/tanitim")) return;
      try {
        const done = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
        if (!done) {
          setStep(0);
          setOpen(true);
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener("label-hunter:open-onboarding", handleOpenManual);
    window.addEventListener("label-hunter:splash-done", handleSplashDone);

    // Eğer SplashScreen bu mount'tan önce zaten kapandıysa kısa gecikmeyle kontrol et
    const fallbackTimer = window.setTimeout(() => {
      if (pathname?.startsWith("/tanitim")) return;
      try {
        const splashSeen = window.sessionStorage.getItem(
          "label_hunter_splash_seen_v2"
        );
        const done = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
        if (splashSeen && !done) {
          setStep(0);
          setOpen(true);
        }
      } catch {
        // ignore
      }
    }, 2800);

    return () => {
      window.removeEventListener("label-hunter:open-onboarding", handleOpenManual);
      window.removeEventListener("label-hunter:splash-done", handleSplashDone);
      window.clearTimeout(fallbackTimer);
    };
  }, [pathname]);

  const finishOnboarding = () => {
    triggerHaptic(12);
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    setOpen(false);
  };

  const handleNext = () => {
    triggerHaptic(10);
    if (step < SLIDES.length - 1) {
      setStep((s) => s + 1);
    } else {
      finishOnboarding();
    }
  };

  const current = SLIDES[step];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="onboarding-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Label Hunter hızlı kullanım turu"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[360px] overflow-hidden rounded-[28px] border border-white/25 bg-cream shadow-2xl"
          >
            {/* Üst Renkli Başlık Alanı */}
            <div
              className={`relative bg-gradient-to-br ${current.accentBg} px-5 pb-6 pt-5 text-white transition-all duration-300`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${current.accentText}`}
                >
                  {current.badge}
                </span>
                <button
                  type="button"
                  onClick={finishOnboarding}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/90 transition hover:bg-white/25"
                >
                  <span>Geç</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-4 flex items-center gap-3">
                {step === 2 ? (
                  <EngineerAvatar size="md" showVerified />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                    {step === 0 ? (
                      <ScanLine className="h-6 w-6 text-white" />
                    ) : (
                      <Droplets className="h-6 w-6 text-white" />
                    )}
                  </div>
                )}
                <h2 className="font-serif text-lg font-semibold leading-snug text-white">
                  {current.title}
                </h2>
              </div>
            </div>

            {/* Özellik Maddeleri + Alt Kontroller */}
            <div className="space-y-4 p-5">
              <ul className="space-y-2.5">
                {current.highlights.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-2xl border border-border-soft bg-surface p-3 text-xs font-medium text-ink shadow-2xs"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sage-soft text-sage">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="leading-snug">{item.text}</span>
                    </li>
                  );
                })}
              </ul>

              {/* İlerleme Noktaları */}
              <div className="flex items-center justify-center gap-1.5 pt-1">
                {SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Adım ${idx + 1}`}
                    onClick={() => setStep(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === step ? "w-6 bg-sage" : "w-1.5 bg-border-soft"
                    }`}
                  />
                ))}
              </div>

              {/* Aksiyon Butonları */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage py-3.5 text-xs font-bold text-cream shadow-sm transition hover:bg-sage-dark active:scale-[0.99]"
                >
                  <span>
                    {step < SLIDES.length - 1 ? "Devam Et" : "Hemen Başla"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                {step === SLIDES.length - 1 && (
                  <Link
                    href="/tanitim"
                    onClick={finishOnboarding}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold text-sage transition hover:bg-sage-soft/60"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>Tanıtım Videolarını ve Örnekleri İncele</span>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
