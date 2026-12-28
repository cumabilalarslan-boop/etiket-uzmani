"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Scale, Trophy, Sparkles, ArrowLeftRight } from "lucide-react";
import { CATEGORY_MAP } from "@/data/categories";
import { SAMPLE_LABEL_DEMOS } from "@/data/sampleLabels";
import type { GarmentCategoryId, LabelAnalysisResult } from "@/types/analysis";
import type { ScanRecord } from "@/types/storage";

interface ComparableItem {
  id: string;
  label: string;
  isDemo: boolean;
  category: GarmentCategoryId;
  analysis: LabelAnalysisResult;
}

interface CompareViewProps {
  scans: ScanRecord[];
}

function getNaturalRatio(analysis: LabelAnalysisResult): number {
  const total = analysis.fibers.reduce((sum, f) => sum + (f.percentage || 0), 0);
  if (total <= 0) return 0;
  const natural = analysis.fibers
    .filter((f) => f.type === "Doğal" || f.type === "Yarı Sentetik")
    .reduce((sum, f) => sum + (f.percentage || 0), 0);
  return Math.round((natural / total) * 100);
}

const METRIC_ROWS = [
  { key: "breathability", label: "Nefes Alabilirlik" },
  { key: "pilling_risk", label: "Tüylenme Direnci" },
  { key: "shrinkage_risk", label: "Çekme Koruması" },
  { key: "care_ease", label: "Bakım Kolaylığı" },
] as const;

export function CompareView({ scans }: CompareViewProps) {
  const items = useMemo<ComparableItem[]>(() => {
    const userItems: ComparableItem[] = scans.map((s) => ({
      id: s.id,
      label: s.customTitle || s.analysis.headline || CATEGORY_MAP[s.category]?.shortLabel || "Ürün",
      isDemo: false,
      category: s.category,
      analysis: s.analysis,
    }));

    const demoItems: ComparableItem[] = SAMPLE_LABEL_DEMOS.map((d) => ({
      id: d.id,
      label: `${d.title} (Örnek)`,
      isDemo: true,
      category: d.category,
      analysis: d.analysis,
    }));

    return userItems.length >= 2 ? userItems : [...userItems, ...demoItems];
  }, [scans]);

  const [idA, setIdA] = useState<string>(() => items[0]?.id ?? "");
  const [idB, setIdB] = useState<string>(() => items[1]?.id ?? items[0]?.id ?? "");
  const [priceA, setPriceA] = useState("");
  const [priceB, setPriceB] = useState("");

  const itemA = items.find((i) => i.id === idA) ?? items[0];
  const itemB = items.find((i) => i.id === idB) ?? items[1] ?? items[0];

  if (!itemA || !itemB) return null;

  const scoreA = itemA.analysis.overall_score;
  const scoreB = itemB.analysis.overall_score;
  const natA = getNaturalRatio(itemA.analysis);
  const natB = getNaturalRatio(itemB.analysis);

  const numPriceA = Number(priceA);
  const numPriceB = Number(priceB);
  const hasBothPrices =
    !Number.isNaN(numPriceA) &&
    !Number.isNaN(numPriceB) &&
    numPriceA > 0 &&
    numPriceB > 0;

  // Kazanan hesaplama
  let winnerSide: "A" | "B" | "tie" = "tie";
  if (scoreA > scoreB + 0.1) winnerSide = "A";
  else if (scoreB > scoreA + 0.1) winnerSide = "B";
  else if (natA > natB) winnerSide = "A";
  else if (natB > natA) winnerSide = "B";

  const winnerItem = winnerSide === "A" ? itemA : winnerSide === "B" ? itemB : null;

  // Fiyat/Performans yorumu
  let priceInsight: string | null = null;
  if (hasBothPrices && winnerItem) {
    const winnerPrice = winnerSide === "A" ? numPriceA : numPriceB;
    const otherPrice = winnerSide === "A" ? numPriceB : numPriceA;
    const scoreDiff = Math.abs(scoreA - scoreB).toFixed(1);
    if (winnerPrice <= otherPrice) {
      priceInsight = `${winnerSide} ürünü hem daha uygun/eşit fiyatlı hem de +${scoreDiff} puan daha yüksek kumaş kalitesiyle açık ara daha mantıklı.`;
    } else {
      const diffTl = Math.round(winnerPrice - otherPrice);
      const valueRatioA = scoreA / numPriceA;
      const valueRatioB = scoreB / numPriceB;
      if (
        (winnerSide === "A" && valueRatioA >= valueRatioB * 0.85) ||
        (winnerSide === "B" && valueRatioB >= valueRatioA * 0.85)
      ) {
        priceInsight = `${winnerSide} ürünü ₺${diffTl} daha pahalı olsa da +${scoreDiff} puanlık kumaş farkı ve uzun ömrüyle fiyat farkına değer görünüyor.`;
      } else {
        priceInsight = `${winnerSide} kumaş olarak daha iyi (+${scoreDiff} puan), ancak ₺${diffTl} fiyat farkı yüksek — bütçe odaklıysanız diğer seçeneği indirimde değerlendirebilirsiniz.`;
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Ürün Seçiciler + Opsiyonel Fiyat */}
      <div className="glass-card space-y-3 rounded-[24px] border border-white/80 p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <Scale className="h-4 w-4 text-coral" />
            <span>İki Ürünü Seç ve Kıyasla</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIdA(itemB.id);
              setIdB(itemA.id);
              setPriceA(priceB);
              setPriceB(priceA);
            }}
            aria-label="A ve B ürünlerini yer değiştir"
            className="inline-flex items-center gap-1 rounded-full bg-linen px-2.5 py-1 text-[10px] font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeftRight className="h-3 w-3" />
            <span>Değiştir</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {/* Ürün A */}
          <div className="space-y-1.5 rounded-2xl border border-sage/25 bg-sage-soft/45 p-2.5">
            <span className="inline-block rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-white">
              Ürün A
            </span>
            <select
              value={itemA.id}
              onChange={(e) => setIdA(e.target.value)}
              aria-label="Ürün A seçimi"
              className="w-full rounded-xl border border-border-soft bg-white px-2 py-1.5 text-[11px] font-semibold text-ink focus:border-sage focus:outline-none"
            >
              {items.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={priceA}
              onChange={(e) => setPriceA(e.target.value)}
              placeholder="₺ Fiyat (opsiyonel)"
              className="w-full rounded-xl border border-border-soft bg-white px-2.5 py-1.5 text-[11px] text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
            />
          </div>

          {/* Ürün B */}
          <div className="space-y-1.5 rounded-2xl border border-denim/25 bg-denim-soft/55 p-2.5">
            <span className="inline-block rounded-full bg-denim px-2 py-0.5 text-[10px] font-bold text-white">
              Ürün B
            </span>
            <select
              value={itemB.id}
              onChange={(e) => setIdB(e.target.value)}
              aria-label="Ürün B seçimi"
              className="w-full rounded-xl border border-border-soft bg-white px-2 py-1.5 text-[11px] font-semibold text-ink focus:border-denim focus:outline-none"
            >
              {items.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={priceB}
              onChange={(e) => setPriceB(e.target.value)}
              placeholder="₺ Fiyat (opsiyonel)"
              className="w-full rounded-xl border border-border-soft bg-white px-2.5 py-1.5 text-[11px] text-ink placeholder:text-ink-subtle focus:border-denim focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Kazanan Kartı */}
      <div className="rounded-[24px] bg-gradient-to-br from-[#164237] via-[#1D5B4C] to-[#25446E] p-4 text-cream shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E09F3E] text-[#171614] shadow-xs">
            <Trophy className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#F7D794]">
              Tekstil Mühendisi Kararı
            </p>
            <h2 className="mt-0.5 font-serif text-base font-semibold text-white">
              {winnerSide === "tie"
                ? "İki ürün kumaş kalitesinde başa baş!"
                : `Kazanan: Ürün ${winnerSide} (${winnerItem?.analysis.overall_score}/10)`}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-cream/85">
              {priceInsight ||
                (winnerSide === "tie"
                  ? "Fiyatlarını yukarıya girerek hangisinin fiyat/performans lideri olduğunu görebilirsiniz."
                  : `${winnerItem?.label} daha dengeli lif yapısı (%${
                      winnerSide === "A" ? natA : natB
                    } doğal/selüloz) ve daha yüksek genel skorla öne çıkıyor.`)}
            </p>
          </div>
        </div>
      </div>

      {/* Yan Yana Skor ve Lif Özeti */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { side: "A", item: itemA, nat: natA, accent: "border-sage/30" },
          { side: "B", item: itemB, nat: natB, accent: "border-denim/30" },
        ].map(({ side, item, nat, accent }) => {
          const isWinner = winnerSide === side;
          return (
            <div
              key={side}
              className={`glass-card rounded-2xl border p-3.5 ${
                isWinner ? "border-coral ring-1 ring-coral/30" : accent
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                  Ürün {side}
                </span>
                {isWinner && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-coral-soft px-2 py-0.5 text-[9.5px] font-bold text-coral">
                    <Sparkles className="h-2.5 w-2.5" />
                    Önde
                  </span>
                )}
              </div>
              <p className="mt-1 font-serif text-2xl font-semibold text-ink">
                {item.analysis.overall_score}
                <span className="text-xs font-normal text-ink-subtle"> /10</span>
              </p>
              <p className="text-[11px] font-bold text-sage">{item.analysis.verdict}</p>
              <p className="mt-2 text-[10.5px] text-ink-muted">
                Doğal/Selüloz: <strong className="text-ink">%{nat}</strong>
              </p>
              <p className="mt-1 line-clamp-2 text-[10px] text-ink-subtle">
                {item.analysis.fibers
                  .slice(0, 3)
                  .map((f) => `%${f.percentage} ${f.name}`)
                  .join(" · ")}
              </p>
            </div>
          );
        })}
      </div>

      {/* 4 Metrik Yan Yana Kıyaslama */}
      <div className="glass-card space-y-3 rounded-[24px] border border-white/80 p-4 shadow-xs">
        <h3 className="font-serif text-sm font-semibold text-ink">
          4 Tüketici Metriği Kıyaslaması
        </h3>
        <div className="space-y-3">
          {METRIC_ROWS.map((row) => {
            const valA = itemA.analysis.metrics[row.key]?.score ?? 3;
            const valB = itemB.analysis.metrics[row.key]?.score ?? 3;
            return (
              <div key={row.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-bold ${
                      valA > valB ? "text-emerald-brand" : "text-ink-muted"
                    }`}
                  >
                    A: {valA}/5
                  </span>
                  <span className="font-semibold text-ink">{row.label}</span>
                  <span
                    className={`font-bold ${
                      valB > valA ? "text-emerald-brand" : "text-ink-muted"
                    }`}
                  >
                    B: {valB}/5
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex justify-end gap-1">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <span
                        key={n}
                        className={`h-1.5 w-full rounded-full ${
                          n <= valA ? "bg-sage" : "bg-border-soft"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={`h-1.5 w-full rounded-full ${
                          n <= valB ? "bg-denim" : "bg-border-soft"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
