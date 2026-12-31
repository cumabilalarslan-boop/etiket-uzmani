"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Droplets,
  Link2,
  PlayCircle,
  Volume2,
  VolumeX,
  WashingMachine,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import { triggerHaptic } from "@/lib/haptics";

const ONBOARDING_STORAGE_KEY = "label_hunter_onboarding_done_v2";
const SPLASH_SESSION_KEY = "label_hunter_splash_seen_v3";

export function openOnboardingTour() {
  try {
    window.dispatchEvent(new Event("label-hunter:open-onboarding"));
  } catch {
    // ignore
  }
}

export function OnboardingModal() {
  const pathname = usePathname();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<0 | 1>(0);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const handleOpenManual = () => {
      setStep(0);
      setMuted(true);
      setOpen(true);
    };

    const handleSplashDone = () => {
      if (pathname?.startsWith("/tanitim")) return;
      try {
        const done = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
        if (!done) {
          setStep(0);
          setMuted(true);
          setOpen(true);
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener("label-hunter:open-onboarding", handleOpenManual);
    window.addEventListener("label-hunter:splash-done", handleSplashDone);

    const fallbackTimer = window.setTimeout(() => {
      if (pathname?.startsWith("/tanitim")) return;
      try {
        const splashSeen = window.sessionStorage.getItem(SPLASH_SESSION_KEY);
        const done = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
        if (splashSeen && !done) {
          setStep(0);
          setMuted(true);
          setOpen(true);
        }
      } catch {
        // ignore
      }
    }, 2800);

    return () => {
      window.removeEventListener(
        "label-hunter:open-onboarding",
        handleOpenManual
      );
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

  const toggleMute = () => {
    triggerHaptic(8);
    setMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
        if (!next) {
          void videoRef.current.play().catch(() => {});
        }
      }
      return next;
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="onboarding-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Label Hunter tanıtım"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[360px] overflow-hidden rounded-[28px] border border-white/25 bg-cream shadow-2xl"
          >
            {step === 0 ? (
              /* ADIM 1: Otomatik Oynayan Kısa Tanıtım Videosu */
              <div>
                <div className="relative h-[330px] w-full overflow-hidden bg-[#0F241E]">
                  <video
                    ref={videoRef}
                    src="/videos/demo-store.mp4"
                    poster="/videos/demo-store-poster.jpg"
                    autoPlay
                    muted={muted}
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />

                  {/* Üst Gradyan + Kontroller */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/65 to-transparent" />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-black/70"
                    >
                      {muted ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5" />
                          <span>Sesi Aç</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-[#6EE7B7]" />
                          <span>Sesli</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={finishOnboarding}
                      className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-black/70"
                    >
                      <span>Geç</span>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Alt Gradyan + Başlık */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F241E] via-[#0F241E]/85 to-transparent px-5 pb-4 pt-12 text-white">
                    <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F7D794] backdrop-blur-xs">
                      Label Hunter · 15 sn
                    </span>
                    <h2 className="mt-1.5 font-serif text-xl font-semibold leading-tight text-white">
                      Etiketi okut, kumaşın gerçeğini gör.
                    </h2>
                  </div>
                </div>

                {/* Alt Görsel Özet Hapları + Butonlar */}
                <div className="space-y-3.5 p-4">
                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    <div className="rounded-xl border border-border-soft bg-surface py-2 px-1">
                      <Camera className="mx-auto h-4 w-4 text-coral" />
                      <span className="mt-1 block text-[10px] font-bold text-ink">
                        Etiket Tara
                      </span>
                    </div>
                    <div className="rounded-xl border border-border-soft bg-surface py-2 px-1">
                      <Droplets className="mx-auto h-4 w-4 text-amber" />
                      <span className="mt-1 block text-[10px] font-bold text-ink">
                        Leke Acil
                      </span>
                    </div>
                    <div className="rounded-xl border border-border-soft bg-surface py-2 px-1">
                      <WashingMachine className="mx-auto h-4 w-4 text-sage" />
                      <span className="mt-1 block text-[10px] font-bold text-ink">
                        Çamaşır
                      </span>
                    </div>
                  </div>

                  {/* Noktalar */}
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="h-1.5 w-6 rounded-full bg-sage" />
                    <button
                      type="button"
                      aria-label="Adım 2"
                      onClick={() => setStep(1)}
                      className="h-1.5 w-1.5 rounded-full bg-border-soft"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setStep(1);
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-2xl border border-border-soft bg-surface py-3 text-xs font-bold text-ink transition hover:bg-linen/60"
                    >
                      <span>Neler Var?</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={finishOnboarding}
                      className="flex items-center justify-center gap-1.5 rounded-2xl bg-coral py-3 text-xs font-bold text-white shadow-sm transition hover:bg-coral-dark active:scale-[0.98]"
                    >
                      <span>Hemen Başla</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* ADIM 2: Görsel Özellik Bannerı (Sıfır Paragraf) */
              <div>
                <div className="relative bg-gradient-to-br from-[#0F241E] via-[#164237] to-[#1D5B4C] px-5 pb-5 pt-4 text-white">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/12 py-1 pl-1 pr-2.5">
                      <EngineerAvatar size="xs" showVerified />
                      <span className="text-[10px] font-semibold text-white">
                        {APP_CONFIG.expert.fullName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={finishOnboarding}
                      className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      <span>Geç</span>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h2 className="mt-3 font-serif text-xl font-semibold leading-tight text-white">
                    Tek uygulamada 4 akıllı araç
                  </h2>
                </div>

                {/* Görsel Mini Kartlar */}
                <div className="space-y-2.5 p-4">
                  {/* 1. Etiket & Link */}
                  <div className="rounded-2xl border border-border-soft bg-surface p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                        <Camera className="h-3.5 w-3.5 text-coral" />
                        <Link2 className="h-3.5 w-3.5 text-denim" />
                        Etiket &amp; Online Link
                      </span>
                      <span className="rounded-full bg-emerald-soft px-2 py-0.5 text-[10px] font-extrabold text-emerald-brand">
                        8.8 · Alınabilir
                      </span>
                    </div>
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-linen">
                      <div className="h-full w-[80%] bg-sage" />
                      <div className="h-full w-[20%] bg-amber" />
                    </div>
                  </div>

                  {/* 2. Leke Acil & Çamaşır */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-2xl border border-coral/25 bg-coral-soft/60 p-3 space-y-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-coral-dark">
                        <Droplets className="h-3.5 w-3.5" />
                        Leke Acil
                      </span>
                      <span className="block text-[10.5px] font-medium text-ink">
                        Fotoğraf çek → kumaşı yakmadan çıkar
                      </span>
                    </div>
                    <div className="rounded-2xl border border-sage/25 bg-sage-soft/70 p-3 space-y-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sage-dark">
                        <WashingMachine className="h-3.5 w-3.5" />
                        Çamaşır
                      </span>
                      <span className="block text-[10.5px] font-medium text-ink">
                        Sepeti çek → birlikte yıkanır mı?
                      </span>
                    </div>
                  </div>

                  {/* Noktalar */}
                  <div className="flex items-center justify-center gap-1.5 pt-1">
                    <button
                      type="button"
                      aria-label="Adım 1"
                      onClick={() => setStep(0)}
                      className="h-1.5 w-1.5 rounded-full bg-border-soft"
                    />
                    <span className="h-1.5 w-6 rounded-full bg-sage" />
                  </div>

                  <button
                    type="button"
                    onClick={finishOnboarding}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage py-3.5 text-xs font-bold text-cream shadow-sm transition hover:bg-sage-dark active:scale-[0.98]"
                  >
                    <span>Hemen Başla</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <Link
                    href="/tanitim"
                    onClick={finishOnboarding}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-[11px] font-semibold text-sage transition hover:bg-sage-soft/50"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>Tüm Videoları Gör (Anasayfa)</span>
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
