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
    <div className="space-y-3.5 pb-6">
      {/* Kompakt Başlık + 2 Sekme */}
      <header className="glass-card rounded-[24px] border border-white/80 p-3.5 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <EngineerAvatar size="sm" showVerified />
          <h1 className="font-serif text-lg font-semibold leading-tight text-ink">
            Acil Bakım
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Bakım araçları"
          className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-linen/90 p-1"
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
