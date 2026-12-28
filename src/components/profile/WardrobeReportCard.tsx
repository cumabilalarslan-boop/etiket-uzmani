"use client";

import { Leaf, Award, Sparkles } from "lucide-react";
import type { ScanRecord } from "@/types/storage";

interface WardrobeReportCardProps {
  scans: ScanRecord[];
}

function resolveArchetype(avgScore: number, naturalPct: number): {
  title: string;
  desc: string;
} {
  if (naturalPct >= 70 && avgScore >= 7.5) {
    return {
      title: "Doğal Lif Koleksiyoneri",
      desc: "Nefes alan pamuk, keten ve yün seçimlerinizle gardırobunuz uzun ömürlü ve cilt dostu.",
    };
  }
  if (avgScore >= 7) {
    return {
      title: "Bilinçli Kumaş Dedektifi",
      desc: "Ürün kategorisine uygun lif karışımlarını başarıyla yakalıyor, tuzaklara düşmüyorsunuz.",
    };
  }
  if (naturalPct < 45) {
    return {
      title: "Sentetik Avcısı",
      desc: "Taranan parçalarda sentetik oranı yüksek; alışveriş öncesi etiket kontrolü sizi büyük hayal kırıklıklarından koruyor.",
    };
  }
  return {
    title: "Dengeli Gardırop Mimarı",
    desc: "Bakım kolaylığı ve kumaş kalitesi arasında pratik bir denge kuruyorsunuz.",
  };
}

export function WardrobeReportCard({ scans }: WardrobeReportCardProps) {
  if (scans.length === 0) {
    return (
      <section className="glass-card rounded-[24px] border border-white/80 p-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-soft text-amber">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-coral">
              Gardırop Karnen
            </span>
            <h2 className="font-serif text-base font-semibold text-ink">
              Alışveriş DNA&apos;n Burada Oluşacak
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              İlk kıyafet etiketlerini taradıkça gardırobunun ortalama kalite puanı, doğal/sentetik
              lif dengesi ve alışveriş arketipin otomatik olarak hesaplanır.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const avgScore =
    scans.reduce((sum, s) => sum + (s.analysis.overall_score || 0), 0) /
    scans.length;

  let naturalWeight = 0;
  let semiWeight = 0;
  let syntheticWeight = 0;

  for (const scan of scans) {
    for (const fiber of scan.analysis.fibers) {
      if (fiber.type === "Doğal") naturalWeight += fiber.percentage;
      else if (fiber.type === "Yarı Sentetik") semiWeight += fiber.percentage;
      else syntheticWeight += fiber.percentage;
    }
  }

  const totalWeight = naturalWeight + semiWeight + syntheticWeight || 100;
  const naturalPct = Math.round((naturalWeight / totalWeight) * 100);
  const semiPct = Math.round((semiWeight / totalWeight) * 100);
  const syntheticPct = Math.max(0, 100 - naturalPct - semiPct);
  const ecoScore = Math.min(100, naturalPct + Math.round(semiPct * 0.75));
  const archetype = resolveArchetype(avgScore, naturalPct + semiPct);

  return (
    <section className="overflow-hidden rounded-[26px] border border-white/80 bg-gradient-to-br from-[#164237] via-[#1D5B4C] to-[#25446E] p-5 text-cream shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.13em] text-[#F7D794]">
          <Sparkles className="h-3 w-3" />
          <span>Gardırop Karnen</span>
        </span>
        <span className="text-[11px] font-semibold text-cream/80">
          {scans.length} tarama
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-white">
            {archetype.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-cream/85">
            {archetype.desc}
          </p>
        </div>
        <div className="shrink-0 rounded-2xl bg-white/15 px-3.5 py-2 text-center backdrop-blur-xs">
          <span className="block font-serif text-2xl font-semibold leading-none text-white">
            {avgScore.toFixed(1)}
          </span>
          <span className="text-[9.5px] font-semibold uppercase tracking-wider text-[#F7D794]">
            Ort. Puan
          </span>
        </div>
      </div>

      {/* Lif DNA Çubuğu */}
      <div className="mt-4 space-y-2 rounded-2xl bg-black/20 p-3.5">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span>Gardırop Lif Dengesi</span>
          <span className="inline-flex items-center gap-1 text-[#A8F0D1]">
            <Leaf className="h-3.5 w-3.5" />
            Eko Skor: %{ecoScore}
          </span>
        </div>

        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/15 gap-0.5 p-0.5">
          {naturalPct > 0 && (
            <div
              style={{ width: `${naturalPct}%` }}
              className="h-full rounded-full bg-[#4ADE80]"
            />
          )}
          {semiPct > 0 && (
            <div
              style={{ width: `${semiPct}%` }}
              className="h-full rounded-full bg-[#60A5FA]"
            />
          )}
          {syntheticPct > 0 && (
            <div
              style={{ width: `${syntheticPct}%` }}
              className="h-full rounded-full bg-[#F59E0B]"
            />
          )}
        </div>

        <div className="flex items-center justify-between text-[10.5px] text-cream/85">
          <span>Doğal %{naturalPct}</span>
          <span>Yarı Sentetik %{semiPct}</span>
          <span>Sentetik %{syntheticPct}</span>
        </div>
      </div>
    </section>
  );
}
