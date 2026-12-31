"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Baby, Droplets, WashingMachine } from "lucide-react";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import { StainRescuePanel } from "@/components/care/StainRescuePanel";
import { LaundryCheckPanel } from "@/components/care/LaundryCheckPanel";
import { BabyCarePanel } from "@/components/care/BabyCarePanel";
import { triggerHaptic } from "@/lib/haptics";

type CareTab = "stain" | "laundry" | "baby";

export default function CareHubPage() {
  const [activeTab, setActiveTab] = useState<CareTab>("stain");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    if (tabParam === "baby" || tabParam === "laundry" || tabParam === "stain") {
      setActiveTab(tabParam);
    }
  }, []);

  return (
    <div className="space-y-3.5 pb-6">
      {/* Kompakt Başlık + 3 Sekme */}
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
          className="mt-3 grid grid-cols-3 gap-1 rounded-2xl bg-linen/90 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "stain"}
            onClick={() => {
              triggerHaptic(10);
              setActiveTab("stain");
            }}
            className={`relative isolate flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold transition-colors ${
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
            <Droplets className="h-3.5 w-3.5" />
            <span>Leke</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "laundry"}
            onClick={() => {
              triggerHaptic(10);
              setActiveTab("laundry");
            }}
            className={`relative isolate flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold transition-colors ${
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
            <WashingMachine className="h-3.5 w-3.5" />
            <span>Çamaşır</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "baby"}
            onClick={() => {
              triggerHaptic(10);
              setActiveTab("baby");
            }}
            className={`relative isolate flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold transition-colors ${
              activeTab === "baby" ? "text-white" : "text-ink-muted"
            }`}
          >
            {activeTab === "baby" && (
              <motion.span
                layoutId="care-hub-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-xl bg-denim shadow-xs"
              />
            )}
            <Baby className="h-3.5 w-3.5" />
            <span>Bebek</span>
          </button>
        </div>
      </header>

      {activeTab === "stain" && <StainRescuePanel />}
      {activeTab === "laundry" && <LaundryCheckPanel />}
      {activeTab === "baby" && <BabyCarePanel />}
    </div>
  );
}

