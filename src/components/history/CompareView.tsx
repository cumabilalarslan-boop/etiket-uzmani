"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeftRight,
  Camera,
  Loader2,
  Scale,
  Sparkles,
  Trophy,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP, GARMENT_CATEGORIES } from "@/data/categories";
import { SAMPLE_LABEL_DEMOS } from "@/data/sampleLabels";
import { compressLabelImage } from "@/lib/imageCompressor";
import { triggerHaptic } from "@/lib/haptics";
import { storageService } from "@/services/storage/storageService";
import { useAuth } from "@/components/auth/AuthContext";
import { useQuota } from "@/hooks/useQuota";
import { useProModal } from "@/components/monetization/ProModalContext";
import { useSensitivities } from "@/components/scan/SensitivityChips";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import type {
  AnalyzeLabelRequest,
  AnalyzeLabelResponse,
  GarmentCategoryId,
  LabelAnalysisResult,
} from "@/types/analysis";
import type { ScanRecord } from "@/types/storage";

interface ComparableItem {
  id: string;
  label: string;
  isDemo: boolean;
  category: GarmentCategoryId;
  priceTl?: number;
  analysis: LabelAnalysisResult;
}

interface CompareViewProps {
  scans: ScanRecord[];
  onScanAdded?: () => Promise<void> | void;
}

const MAX_FREE_GUEST_SCANS = 3;
const GUEST_SCANS_STORAGE_KEY = "label_hunter_guest_scans_used_v1";

function generateRecordId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `scan_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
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

export function CompareView({ scans, onScanAdded }: CompareViewProps) {
  const { user, signInWithGoogle } = useAuth();
  const { hasCredits, consumeCredit } = useQuota();
  const { openProModal } = useProModal();
  const { selected: sensitivities } = useSensitivities();

  const [sessionScans, setSessionScans] = useState<ComparableItem[]>([]);
  const [scanCategory, setScanCategory] =
    useState<GarmentCategoryId>("tshirt_shirt");
  const [scanningSlot, setScanningSlot] = useState<"A" | "B" | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const inputARef = useRef<HTMLInputElement>(null);
  const inputBRef = useRef<HTMLInputElement>(null);

  const items = useMemo<ComparableItem[]>(() => {
    const userItems: ComparableItem[] = scans.map((s) => ({
      id: s.id,
      label:
        s.customTitle ||
        s.analysis.headline ||
        CATEGORY_MAP[s.category]?.shortLabel ||
        "Ürün",
      isDemo: false,
      category: s.category,
      priceTl: s.priceTl,
      analysis: s.analysis,
    }));

    const existingIds = new Set(userItems.map((i) => i.id));
    const uniqueSessionItems = sessionScans.filter((s) => !existingIds.has(s.id));

    const demoItems: ComparableItem[] = SAMPLE_LABEL_DEMOS.map((d) => ({
      id: d.id,
      label: `${d.title} (Örnek)`,
      isDemo: true,
      category: d.category,
      priceTl: d.analysis.price_evaluation?.price_tl,
      analysis: d.analysis,
    }));

    const realItems = [...uniqueSessionItems, ...userItems];
    return realItems.length >= 2 ? realItems : [...realItems, ...demoItems];
  }, [scans, sessionScans]);

  const [idA, setIdA] = useState<string>(() => items[0]?.id ?? "");
  const [idB, setIdB] = useState<string>(() => items[1]?.id ?? items[0]?.id ?? "");
  const [priceA, setPriceA] = useState("");
  const [priceB, setPriceB] = useState("");

  const itemA = items.find((i) => i.id === idA) ?? items[0];
  const itemB = items.find((i) => i.id === idB) ?? items[1] ?? items[0];

  const triggerSlotCamera = (slot: "A" | "B") => {
    if (scanningSlot) return;
    setScanError(null);
    if (slot === "A") {
      inputARef.current?.click();
    } else {
      inputBRef.current?.click();
    }
    triggerHaptic(15);
  };

  const handleSlotFile = async (
    slot: "A" | "B",
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setScanError(null);

    // Kredi kontrolü (misafir ilk 3 hak / üye bakiyesi)
    let guestUsed = 0;
    try {
      guestUsed = Number(window.localStorage.getItem(GUEST_SCANS_STORAGE_KEY) || "0");
    } catch {
      guestUsed = 0;
    }

    let activeUser = user;
    if (!activeUser && guestUsed >= MAX_FREE_GUEST_SCANS) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }
    if (activeUser && !hasCredits) {
      openProModal("quota_exhausted");
      return;
    }

    setScanningSlot(slot);
    try {
      const compressed = await compressLabelImage(file);
      const rawPrice = slot === "A" ? Number(priceA) : Number(priceB);
      const priceTl =
        !Number.isNaN(rawPrice) && rawPrice > 0 && rawPrice <= 10_000_000
          ? Math.round(rawPrice)
          : undefined;

      const payload: AnalyzeLabelRequest = {
        imageBase64: compressed.base64,
        mimeType: compressed.mimeType,
        category: scanCategory,
        priceTl,
        sensitivities: sensitivities.length > 0 ? sensitivities : undefined,
      };

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (activeUser) {
        const idToken = await activeUser.getIdToken();
        headers.Authorization = `Bearer ${idToken}`;
      }

      const response = await fetch(`${APP_CONFIG.apiBaseUrl}/api/analyze-label`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const json = (await response.json()) as AnalyzeLabelResponse;

      if (!response.ok || !json.success || !json.data) {
        setScanError(
          json.error || "Etiket analiz edilemedi. Lütfen daha net tekrar çekin."
        );
        return;
      }

      const analysis = json.data;
      if (!analysis.is_valid_label) {
        setScanError(
          analysis.error_message ||
            "Etiket tam okunamadı (hakkınızdan düşülmedi). Lütfen daha yakından tekrar çekin."
        );
        return;
      }

      const recordId = generateRecordId();
      const customLabel = `Kabin ${slot} · ${CATEGORY_MAP[scanCategory]?.shortLabel ?? "Ürün"}`;
      const newRecord: ScanRecord = {
        id: recordId,
        ownerId: activeUser?.uid ?? "",
        createdAt: new Date().toISOString(),
        category: scanCategory,
        customTitle: customLabel,
        priceTl,
        thumbnailDataUrl: compressed.thumbnailDataUrl,
        analysis,
        isFavorite: false,
      };

      if (activeUser) {
        await storageService.saveScan(newRecord);
        if (json.shouldDeductCredit) {
          await consumeCredit();
        }
        await onScanAdded?.();
      } else if (json.shouldDeductCredit) {
        try {
          window.localStorage.setItem(
            GUEST_SCANS_STORAGE_KEY,
            String(guestUsed + 1)
          );
        } catch {
          // ignore
        }
      }

      const newComparable: ComparableItem = {
        id: recordId,
        label: customLabel,
        isDemo: false,
        category: scanCategory,
        priceTl,
        analysis,
      };

      setSessionScans((prev) => [newComparable, ...prev]);
      if (slot === "A") setIdA(recordId);
      else setIdB(recordId);
      triggerHaptic(20);
    } catch {
      setScanError("Bağlantı hatası oluştu. Lütfen tekrar deneyin.");
    } finally {
      setScanningSlot(null);
    }
  };

  if (!itemA || !itemB) return null;

  const scoreA = itemA.analysis.overall_score;
  const scoreB = itemB.analysis.overall_score;
  const natA = getNaturalRatio(itemA.analysis);
  const natB = getNaturalRatio(itemB.analysis);

  const pillA = itemA.analysis.metrics.pilling_risk?.score ?? 3;
  const pillB = itemB.analysis.metrics.pilling_risk?.score ?? 3;
  const breathA = itemA.analysis.metrics.breathability?.score ?? 3;
  const breathB = itemB.analysis.metrics.breathability?.score ?? 3;

  const numPriceA = Number(priceA || itemA.priceTl || 0);
  const numPriceB = Number(priceB || itemB.priceTl || 0);
  const hasBothPrices =
    !Number.isNaN(numPriceA) &&
    !Number.isNaN(numPriceB) &&
    numPriceA > 0 &&
    numPriceB > 0;

  let winnerSide: "A" | "B" | "tie" = "tie";
  if (scoreA > scoreB + 0.1) winnerSide = "A";
  else if (scoreB > scoreA + 0.1) winnerSide = "B";
  else if (natA > natB) winnerSide = "A";
  else if (natB > natA) winnerSide = "B";

  const winnerItem =
    winnerSide === "A" ? itemA : winnerSide === "B" ? itemB : null;

  // 2 cümlelik net Tekstil Mühendisi karşılaştırma özeti (skor + tüylenme + terletme + fiyat)
  const buildComparisonSummary = (): string => {
    const firstSentence =
      winnerSide === "tie"
        ? `İki ürün de ${scoreA}/10 puanla genel kalitede başa baş; tüylenme direnci (A: ${pillA}/5, B: ${pillB}/5) ve nefes alabilirlik (A: ${breathA}/5, B: ${breathB}/5) açısından benzer performans sunuyor.`
        : `Ürün ${winnerSide}, ${Math.abs(scoreA - scoreB).toFixed(1)} puanlık skor üstünlüğü ve %${winnerSide === "A" ? natA : natB} doğal/selüloz lif oranıyla öne çıkıyor; tüylenme direncinde ${winnerSide === "A" ? pillA : pillB}/5, nefes alabilirlikte ${winnerSide === "A" ? breathA : breathB}/5 performans veriyor.`;

    if (hasBothPrices && winnerItem) {
      const winnerPrice = winnerSide === "A" ? numPriceA : numPriceB;
      const otherPrice = winnerSide === "A" ? numPriceB : numPriceA;
      if (winnerPrice <= otherPrice) {
        return `${firstSentence} Üstelik daha uygun veya eşit fiyatlı olduğu için fiyat/performans açısından açık ara mantıklı tercih.`;
      }
      const diffTl = Math.round(winnerPrice - otherPrice).toLocaleString("tr-TR");
      const ratioA = scoreA / numPriceA;
      const ratioB = scoreB / numPriceB;
      const worthIt =
        (winnerSide === "A" && ratioA >= ratioB * 0.85) ||
        (winnerSide === "B" && ratioB >= ratioA * 0.85);
      return worthIt
        ? `${firstSentence} ${diffTl} TL daha pahalı olsa da uzun ömürlü kumaş yapısıyla bu fiyat farkını hak ediyor.`
        : `${firstSentence} Ancak aradaki ${diffTl} TL fiyat farkı yüksek; bütçe önceliğiniz varsa diğer ürünü indirimde düşünebilirsiniz.`;
    }

    if (winnerSide === "tie") {
      return `${firstSentence} Fiyatlarını yukarıdaki kutulara girerek fiyat/performans liderini anında belirleyebilirsiniz.`;
    }

    const runnerUpSide = winnerSide === "A" ? "B" : "A";
    const pillDiff =
      winnerSide === "A" ? pillA - pillB : pillB - pillA;
    const breathDiff =
      winnerSide === "A" ? breathA - breathB : breathB - breathA;
    if (pillDiff > 0 && breathDiff > 0) {
      return `${firstSentence} Ürün ${runnerUpSide}'ye göre hem daha az tüylenir hem de gün boyu daha az terletir.`;
    }
    if (pillDiff > 0) {
      return `${firstSentence} Özellikle tüylenmeye karşı daha dayanıklı olduğu için uzun vadede formunu daha iyi korur.`;
    }
    if (breathDiff > 0) {
      return `${firstSentence} Daha yüksek hava geçirgenliği sayesinde gün içinde terletme riski daha düşüktür.`;
    }
    return `${firstSentence} Kararı netleştirmek için her iki ürünün TL fiyatını da yukarıya ekleyebilirsiniz.`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Gizli senkron kamera inputları (Kabin Modu A & B) */}
      <input
        ref={inputARef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => void handleSlotFile("A", e)}
        className="sr-only"
      />
      <input
        ref={inputBRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => void handleSlotFile("B", e)}
        className="sr-only"
      />

      {/* Kabin Modu: Arka Arkaya 2 Etiket Okut veya Geçmişten Seç */}
      <div className="glass-card space-y-3 rounded-[24px] border border-white/80 p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <Scale className="h-4 w-4 text-coral" strokeWidth={1.9} />
            <span>Kabin Modu: 2 Etiketi Kıyasla</span>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              setIdA(itemB.id);
              setIdB(itemA.id);
              setPriceA(priceB);
              setPriceB(priceA);
            }}
            aria-label="A ve B ürünlerini yer değiştir"
            className="inline-flex items-center gap-1 rounded-full bg-linen px-2.5 py-1 text-[10px] font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeftRight className="h-3 w-3" strokeWidth={1.9} />
            <span>Değiştir</span>
          </button>
        </div>

        {/* Canlı tarama için ürün kategorisi */}
        <div className="flex items-center gap-2 rounded-xl bg-cream/80 px-2.5 py-1.5">
          <span className="shrink-0 text-[10.5px] font-semibold text-ink-subtle">
            Tarama Kategorisi:
          </span>
          <select
            value={scanCategory}
            onChange={(e) => setScanCategory(e.target.value as GarmentCategoryId)}
            aria-label="Kabin modu tarama kategorisi"
            className="w-full bg-transparent text-[11px] font-bold text-ink focus:outline-none"
          >
            {GARMENT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {scanError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-terracotta/30 bg-terracotta-soft px-3 py-2 text-[11px] font-medium text-terracotta"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>{scanError}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          {/* Ürün A */}
          <div className="space-y-2 rounded-2xl border border-sage/25 bg-sage-soft/45 p-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-block rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-white">
                Ürün A
              </span>
            </div>

            <button
              type="button"
              onClick={() => triggerSlotCamera("A")}
              disabled={scanningSlot !== null}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-sage px-2.5 py-2 text-[11px] font-bold text-white shadow-xs transition hover:bg-sage-dark active:scale-95 disabled:opacity-60"
            >
              {scanningSlot === "A" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Analiz ediliyor...</span>
                </>
              ) : (
                <>
                  <Camera className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>1. Etiketi Çek</span>
                </>
              )}
            </button>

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
              placeholder="Fiyat TL (opsiyonel)"
              className="w-full rounded-xl border border-border-soft bg-white px-2.5 py-1.5 text-[11px] text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
            />
          </div>

          {/* Ürün B */}
          <div className="space-y-2 rounded-2xl border border-denim/25 bg-denim-soft/55 p-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-block rounded-full bg-denim px-2 py-0.5 text-[10px] font-bold text-white">
                Ürün B
              </span>
            </div>

            <button
              type="button"
              onClick={() => triggerSlotCamera("B")}
              disabled={scanningSlot !== null}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-denim px-2.5 py-2 text-[11px] font-bold text-white shadow-xs transition hover:brightness-110 active:scale-95 disabled:opacity-60"
            >
              {scanningSlot === "B" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Analiz ediliyor...</span>
                </>
              ) : (
                <>
                  <Camera className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>2. Etiketi Çek</span>
                </>
              )}
            </button>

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
              placeholder="Fiyat TL (opsiyonel)"
              className="w-full rounded-xl border border-border-soft bg-white px-2.5 py-1.5 text-[11px] text-ink placeholder:text-ink-subtle focus:border-denim focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Kazanan Kartı */}
      <div className="rounded-[24px] bg-gradient-to-br from-[#164237] via-[#1D5B4C] to-[#25446E] p-4 text-cream shadow-sm">
        <div className="flex items-start gap-3">
          <div className="relative shrink-0">
            <EngineerAvatar size="md" showVerified />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F7D794]">
              <Trophy className="h-3 w-3" strokeWidth={2} />
              <span>{APP_CONFIG.expert.analysisLabel} · Kabin Kararı</span>
            </div>
            <h2 className="mt-0.5 font-serif text-base font-semibold text-white">
              {winnerSide === "tie"
                ? "İki ürün kumaş kalitesinde başa baş!"
                : `Kazanan: Ürün ${winnerSide} (${winnerItem?.analysis.overall_score}/10)`}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-cream/90">
              {buildComparisonSummary()}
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
                    <Sparkles className="h-2.5 w-2.5" strokeWidth={2} />
                    Kazanan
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
