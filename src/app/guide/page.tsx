"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Ban,
  BookOpen,
  CheckCircle2,
  Droplets,
  Flame,
  Hand,
  Minus,
  Search,
  ShieldOff,
  Sparkles,
  WashingMachine,
} from "lucide-react";
import {
  CARE_SYMBOLS,
  FABRIC_DICTIONARY,
  type CareSymbolIconKey,
} from "@/data/fabricGuide";
import { DisclaimerCard } from "@/components/legal/DisclaimerCard";
import type { FiberOrigin } from "@/types/analysis";

type GuideTab = "fabrics" | "symbols";
type OriginFilter = "all" | FiberOrigin;

const ORIGIN_FILTERS: { id: OriginFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "natural", label: "Doğal" },
  { id: "semi_synthetic", label: "Yarı Sentetik" },
  { id: "synthetic", label: "Sentetik" },
];

const ORIGIN_BADGE_STYLE: Record<FiberOrigin, string> = {
  natural: "bg-emerald-soft text-emerald-brand",
  semi_synthetic: "bg-denim-soft text-denim",
  synthetic: "bg-amber-soft text-amber",
};

const CARE_ICON_MAP: Record<CareSymbolIconKey, typeof Droplets> = {
  wash_gentle: Droplets,
  wash_hand: Hand,
  no_tumble_dry: Ban,
  flat_dry: Minus,
  iron_low: Flame,
  no_bleach: ShieldOff,
  dry_clean: Sparkles,
};

function MiniDots({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`5 üzerinden ${value}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`h-1.5 w-3.5 rounded-full ${
            n <= value ? "bg-sage" : "bg-border-soft"
          }`}
        />
      ))}
    </div>
  );
}

export default function GuidePage() {
  const [activeTab, setActiveTab] = useState<GuideTab>("fabrics");
  const [search, setSearch] = useState("");
  const [originFilter, setOriginFilter] = useState<OriginFilter>("all");

  const filteredFabrics = useMemo(() => {
    const q = search.toLocaleLowerCase("tr-TR").trim();
    return FABRIC_DICTIONARY.filter((item) => {
      if (originFilter !== "all" && item.origin !== originFilter) return false;
      if (!q) return true;
      const haystack = [
        item.name,
        item.originLabel,
        item.summary,
        item.bestFor,
        ...item.englishNames,
      ]
        .join(" ")
        .toLocaleLowerCase("tr-TR");
      return haystack.includes(q);
    });
  }, [search, originFilter]);

  const filteredSymbols = useMemo(() => {
    const q = search.toLocaleLowerCase("tr-TR").trim();
    if (!q) return CARE_SYMBOLS;
    return CARE_SYMBOLS.filter((item) => {
      const haystack = `${item.group} ${item.title} ${item.meaning} ${item.engineerTip}`.toLocaleLowerCase(
        "tr-TR"
      );
      return haystack.includes(q);
    });
  }, [search]);

  return (
    <div className="space-y-4">
      <section className="rounded-[24px] bg-gradient-to-br from-[#25446E] to-[#1D5B4C] p-5 text-cream shadow-sm">
        <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F7D794]">
          Tekstil Rehberi
        </span>
        <h1 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-white">
          Kumaş Sözlüğü & Bakım Kılavuzu
        </h1>
        <p className="mt-1 text-xs text-cream/85 leading-relaxed">
          Tarama yapmadan da etiketlerdeki yabancı lif adlarını ve yıkama sembollerini hızlıca çözün.
        </p>
      </section>

      <div className="glass-card grid grid-cols-2 gap-1.5 rounded-2xl border border-white/80 p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab("fabrics")}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === "fabrics"
              ? "bg-coral text-white shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <BookOpen className="h-4 w-4" strokeWidth={1.75} />
          <span>Kumaş Sözlüğü ({FABRIC_DICTIONARY.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("symbols")}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === "symbols"
              ? "bg-coral text-white shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <WashingMachine className="h-4 w-4" strokeWidth={1.75} />
          <span>Yıkama Sembolleri</span>
        </button>
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
          strokeWidth={1.75}
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={
            activeTab === "fabrics"
              ? "Kumaş ara (örn. Modal, Kaşmir, Kupro, Kenevir, Elastan...)"
              : "Sembol veya talimat ara (örn. kurutma, 30°, ütü...)"
          }
          className="w-full rounded-2xl border border-border-soft bg-white/95 py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
        />
      </div>

      {activeTab === "fabrics" && (
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {ORIGIN_FILTERS.map((f) => {
            const active = originFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setOriginFilter(f.id)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-sage bg-sage text-cream"
                    : "border-border-soft bg-white/95 text-ink-muted hover:border-sage/40"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      )}

      {activeTab === "fabrics" ? (
        <div className="space-y-3">
          {filteredFabrics.length === 0 ? (
            <div className="glass-card rounded-2xl border border-white/80 p-6 text-center text-sm text-ink-muted">
              Aramanızla eşleşen bir lif bulunamadı.
            </div>
          ) : (
            filteredFabrics.map((fabric, idx) => (
              <motion.article
                key={fabric.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="glass-card rounded-2xl border border-white/80 p-4 shadow-[0_1px_4px_rgba(26,26,26,0.04)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-ink">
                      {fabric.name}
                    </h2>
                    <p className="text-[11px] text-ink-subtle">
                      Etiketlerde: {fabric.englishNames.join(" · ")}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${ORIGIN_BADGE_STYLE[fabric.origin]}`}
                  >
                    {fabric.originLabel}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                  {fabric.summary}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-cream px-3 py-2.5">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                      Nefes Alabilirlik
                    </span>
                    <div className="mt-1">
                      <MiniDots value={fabric.breathability} />
                    </div>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                      Tüylenme Direnci
                    </span>
                    <div className="mt-1">
                      <MiniDots value={fabric.pillingResistance} />
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs">
                  <p className="flex items-start gap-1.5 text-ink">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-brand"
                      strokeWidth={1.85}
                    />
                    <span>
                      <strong className="font-semibold">İdeal kullanım:</strong> {fabric.bestFor}
                    </span>
                  </p>
                  <p className="flex items-start gap-1.5 text-ink-muted">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber"
                      strokeWidth={1.85}
                    />
                    <span>
                      <strong className="font-semibold text-ink">Dikkat:</strong> {fabric.watchOut}
                    </span>
                  </p>
                </div>
              </motion.article>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSymbols.length === 0 ? (
            <div className="glass-card rounded-2xl border border-white/80 p-6 text-center text-sm text-ink-muted">
              Aramanızla eşleşen bir yıkama sembolü bulunamadı.
            </div>
          ) : (
            filteredSymbols.map((symbol, idx) => {
              const CareIcon = CARE_ICON_MAP[symbol.iconKey] ?? WashingMachine;
              return (
                <motion.article
                  key={symbol.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="glass-card rounded-2xl border border-white/80 p-4 shadow-xs"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-border-soft bg-cream text-sage">
                      <CareIcon className="h-4.5 w-4.5" strokeWidth={1.75} />
                      <span className="font-mono text-[9.5px] font-bold text-ink">
                        {symbol.code}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-sage">
                        {symbol.group}
                      </span>
                      <h2 className="font-serif text-base font-semibold text-ink">
                        {symbol.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                        {symbol.meaning}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-sage-soft/65 px-3 py-2 text-xs text-sage-dark">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" strokeWidth={1.85} />
                    <span>
                      <strong>Mühendis Notu:</strong> {symbol.engineerTip}
                    </span>
                  </div>
                </motion.article>
              );
            })
          )}
        </div>
      )}

      <DisclaimerCard variant="compact" />
    </div>
  );
}
