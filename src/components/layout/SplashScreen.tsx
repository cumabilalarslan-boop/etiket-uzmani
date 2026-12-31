"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ScanLine } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";

const SPLASH_SESSION_KEY = "label_hunter_splash_seen_v3";
const SPLASH_DURATION_MS = 2500;

/**
 * Oturum başına ilk açılışta yalnızca 1 kez oynayan 2.5 sn editoryal açılış animasyonu.
 * Dokunulduğunda anında geçilebilir; prefers-reduced-motion tercihine saygı duyar.
 */
export function SplashScreen() {
  const [visible, setVisible] = useState(false);

  const dismiss = () => {
    setVisible(false);
    try {
      window.dispatchEvent(new Event("label-hunter:splash-done"));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      const reducedMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reducedMotion) {
        window.dispatchEvent(new Event("label-hunter:splash-done"));
        return;
      }

      const alreadySeen = window.sessionStorage.getItem(SPLASH_SESSION_KEY);
      if (alreadySeen) {
        window.dispatchEvent(new Event("label-hunter:splash-done"));
        return;
      }

      window.sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
      setVisible(true);

      const timer = window.setTimeout(() => {
        setVisible(false);
        window.dispatchEvent(new Event("label-hunter:splash-done"));
      }, SPLASH_DURATION_MS);

      return () => window.clearTimeout(timer);
    } catch {
      // sessionStorage erişilemezse açılışı engelleme
    }
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="label-hunter-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          role="presentation"
          aria-label="Label Hunter açılıyor"
          className="absolute inset-0 z-50 flex cursor-pointer flex-col items-center justify-between bg-gradient-to-br from-[#0F241E] via-[#164237] to-[#1D5B4C] px-6 py-12 text-[#FAF7F2] select-none"
        >
          {/* Üst yumuşak ışık halesi */}
          <div className="pointer-events-none absolute -top-12 right-0 h-56 w-56 rounded-full bg-[#D95338]/25 blur-3xl" />
          <div className="pointer-events-none absolute bottom-10 -left-10 h-56 w-56 rounded-full bg-[#E09F3E]/22 blur-3xl" />

          <div className="h-6" />

          {/* Merkez: Dokuma Etiket Çerçevesi + Çift Geçişli Tarama Işığı + Logo */}
          <div className="relative flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-[28px] border border-white/25 bg-white/10 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.55)] backdrop-blur-md"
            >
              {/* İç dikiş çizgisi */}
              <div className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-dashed border-[#F7D794]/55" />

              <ScanLine className="h-10 w-10 text-[#FAF7F2]" strokeWidth={1.65} />

              {/* Çift geçişli tarama ışığı */}
              <motion.div
                initial={{ y: -44, opacity: 0 }}
                animate={{
                  y: [-44, 44, -44, 44],
                  opacity: [0, 1, 1, 1, 0],
                }}
                transition={{ duration: 2.1, delay: 0.2, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-x-2 h-[2px] bg-[#6EE7B7] shadow-[0_0_16px_3px_rgba(110,231,183,0.9)]"
              />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
              className="mt-5 font-serif text-3xl font-semibold tracking-tight text-white"
            >
              {APP_CONFIG.name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45, ease: "easeOut" }}
              className="mt-1.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#F7D794]"
            >
              Kumaşın Gerçek Kalitesini Yakala
            </motion.p>

            {/* Zarif yüklenme çizgisi */}
            <div className="mt-5 h-1 w-32 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.25, ease: [0.22, 1, 0.36, 1] }}
                className="h-full origin-left rounded-full bg-gradient-to-r from-[#6EE7B7] via-[#F7D794] to-[#D95338]"
              />
            </div>
          </div>

          {/* Alt Uzman İmzası + Geçme İpucu */}
          <div className="relative flex flex-col items-center gap-3">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55, ease: "easeOut" }}
              className="flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-md"
            >
              <EngineerAvatar size="xs" showVerified />
              <div className="text-left leading-tight">
                <p className="text-[11px] font-semibold text-white">
                  {APP_CONFIG.expert.analysisLabel}
                </p>
                <p className="text-[9.5px] text-white/75">
                  {APP_CONFIG.expert.fullName} · {APP_CONFIG.expert.title}
                </p>
              </div>
            </motion.div>

            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              transition={{ duration: 0.4, delay: 0.9 }}
              className="text-[10px] font-medium tracking-wide text-white/70"
            >
              Geçmek için dokun
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
