"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Droplets, WashingMachine } from "lucide-react";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import { StainRescuePanel } from "@/components/care/StainRescuePanel";
import { LaundryCheckPanel } from "@/components/care/LaundryCheckPanel";
import { triggerHaptic } from "@/lib/haptics";

type CareTab = "stain" | "laundry";

export default function CareHubPage() {
  const [activeTab, setActiveTab] = useState<CareTab>("stain");

  return (
    <div className="space-y-4 pb-6">
      {/* Üst Başlık */}
      <header className="glass-card rounded-[26px] border border-white/80 p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <EngineerAvatar size="md" />
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-coral-soft px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-coral-dark">
              Evde Acil Bakım
            </span>
            <h1 className="mt-1 font-serif text-xl font-semibold leading-tight text-ink">
              Leke &amp; Çamaşır Asistanı
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted">
              Kumaşı yakmadan leke çıkar, makinede renk ve çekme kazasını önle.
            </p>
          </div>
        </div>

        {/* 2 Ana Araç Sekmesi */}
        <div
          role="tablist"
          aria-label="Bakım araçları"
          className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-linen/90 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "stain"}
            onClick={() => {
              triggerHaptic(10);
              setActiveTab("stain");
            }}
            className={`relative isolate flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-colors ${
              activeTab === "stain" ? "text-white" : "text-ink-muted"
            }`}
          >
            {activeTab === "stain" && (
              <motion.span
                layoutId="care-hub-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-coral shadow-xs"
              />
            )}
            <Droplets className="h-4 w-4" />
            <span>Leke Acil</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "laundry"}
            onClick={() => {
              triggerHaptic(10);
              setActiveTab("laundry");
            }}
            className={`relative isolate flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-colors ${
              activeTab === "laundry" ? "text-cream" : "text-ink-muted"
            }`}
          >
            {activeTab === "laundry" && (
              <motion.span
                layoutId="care-hub-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-sage shadow-xs"
              />
            )}
            <WashingMachine className="h-4 w-4" />
            <span>Birlikte Yıkanır mı?</span>
          </button>
        </div>
      </header>

      {activeTab === "stain" ? <StainRescuePanel /> : <LaundryCheckPanel />}
    </div>
  );
}
