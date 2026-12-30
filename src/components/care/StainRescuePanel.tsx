"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  ImagePlus,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  WashingMachine,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import {
  COLOR_PRESETS,
  FABRIC_PRESETS,
  STAIN_PRESETS,
} from "@/data/carePresets";
import { useAuth } from "@/components/auth/AuthContext";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import {
  compressLabelImage,
  type CompressedImagePayload,
} from "@/lib/imageCompressor";
import { triggerHaptic } from "@/lib/haptics";
import type {
  StainAgeOption,
  StainRescueRequest,
  StainRescueResponse,
  StainRescueResult,
} from "@/types/care";

export function StainRescuePanel() {
  const { user } = useAuth();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [selectedStain, setSelectedStain] = useState<string>("");
  const [customStain, setCustomStain] = useState<string>("");
  const [selectedFabric, setSelectedFabric] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [stainAge, setStainAge] = useState<StainAgeOption | null>(null);
  const [preparedImage, setPreparedImage] =
    useState<CompressedImagePayload | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<StainRescueResult | null>(null);
  const [showEngineerNote, setShowEngineerNote] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrorMsg(null);
    setIsCompressing(true);
    try {
      const compressed = await compressLabelImage(file);
      setPreparedImage(compressed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Fotoğraf hazırlanamadı."
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleAnalyze = async () => {
    const effectiveStain = customStain.trim() || selectedStain;
    if (!effectiveStain && !preparedImage) {
      setErrorMsg("Lütfen bir fotoğraf çekin veya aşağıdan leke türünü seçin.");
      return;
    }

    triggerHaptic(15);
    setErrorMsg(null);
    setIsAnalyzing(true);
    setResult(null);
    setShowEngineerNote(false);

    const payload: StainRescueRequest = {
      imageBase64: preparedImage?.base64,
      mimeType: preparedImage?.mimeType,
      stainType: effectiveStain || undefined,
      fabricType: selectedFabric || undefined,
      fabricColor: selectedColor || undefined,
      stainAge: stainAge || undefined,
    };

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (user) {
        const token = await user.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${APP_CONFIG.apiBaseUrl}/api/stain-rescue`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      let json: StainRescueResponse | null = null;
      try {
        json = (await res.json()) as StainRescueResponse;
      } catch {
        json = null;
      }

      if (!res.ok || !json?.success || !json.data) {
        setErrorMsg(
          json?.error ||
            "Leke reçetesi oluşturulamadı. Lütfen tekrar deneyin."
        );
        return;
      }

      setResult(json.data);
      document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg(
        "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    triggerHaptic(10);
    setResult(null);
    setErrorMsg(null);
    setShowEngineerNote(false);
  };

  if (result) {
    const riskStyle =
      result.risk_level === "Kolay Çıkar"
        ? "bg-emerald-soft text-emerald-brand border-emerald-brand/25"
        : result.risk_level === "Dikkatli Müdahale"
          ? "bg-amber-soft text-amber border-amber/30"
          : "bg-terracotta-soft text-terracotta border-terracotta/30";

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3 py-1.5 text-xs font-bold text-ink shadow-2xs transition hover:bg-cream active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Geri Dön</span>
        </button>

        {/* Başlık ve Karar Kartı */}
        <div className="glass-card rounded-[26px] border border-white/80 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
              {result.detected_stain}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${riskStyle}`}
            >
              <Droplets className="h-3.5 w-3.5" />
              {result.risk_level}
            </span>
          </div>

          <h2 className="mt-2 font-serif text-xl font-semibold leading-snug text-ink">
            {result.headline}
          </h2>

          {/* İlk 30 Saniye */}
          <div className="mt-4 rounded-2xl border border-sage/20 bg-sage-soft/75 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sage-dark">
              <Clock className="h-3.5 w-3.5" />
              İlk 30 Saniyede Hemen Yap
            </p>
            <p className="mt-1 text-sm font-medium leading-relaxed text-ink">
              {result.first_30_seconds}
            </p>
          </div>
        </div>

        {/* SAKIN YAPMA Kırmızı Uyarı Kutusu */}
        {result.never_do.length > 0 && (
          <div className="rounded-[24px] border border-terracotta/30 bg-terracotta-soft/90 p-4 shadow-xs">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-terracotta">
              <ShieldAlert className="h-4 w-4" />
              Sakın Yapma!
            </p>
            <ul className="mt-2.5 space-y-2">
              {result.never_do.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-[13px] font-medium leading-snug text-ink"
                >
                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-terracotta text-[10px] font-bold text-white">
                    ✕
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Evde Gereken Malzemeler */}
        {result.home_ingredients.length > 0 && (
          <div className="glass-card rounded-[24px] border border-white/80 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
              Evde Gerekenler
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {result.home_ingredients.map((ing, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-border-soft bg-cream px-3 py-1.5 text-xs font-semibold text-ink"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Adım Adım Uygulama */}
        <div className="glass-card rounded-[26px] border border-white/80 p-4 space-y-3">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sage">
            <CheckCircle2 className="h-4 w-4" />
            Adım Adım Çıkarma Planı
          </p>
          <ol className="space-y-3">
            {result.steps.map((step) => (
              <li
                key={step.step_number}
                className="flex items-start gap-3 rounded-2xl border border-border-soft/80 bg-white/85 p-3.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage text-xs font-bold text-cream">
                  {step.step_number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-ink">{step.title}</h3>
                    {step.wait_time && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2 py-0.5 text-[11px] font-bold text-amber">
                        <Clock className="h-3 w-3" />
                        {step.wait_time}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Sonrasında Makine Ayarı */}
        <div className="glass-card rounded-[24px] border border-white/80 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-denim">
            <WashingMachine className="h-4 w-4" />
            Sonrasında Makinede Nasıl Yıkanır?
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-denim-soft/70 p-2.5">
              <span className="block text-[10px] font-semibold uppercase text-denim/80">
                Program
              </span>
              <span className="mt-0.5 block text-xs font-bold text-ink">
                {result.wash_after.program}
              </span>
            </div>
            <div className="rounded-xl bg-denim-soft/70 p-2.5">
              <span className="block text-[10px] font-semibold uppercase text-denim/80">
                Sıcaklık
              </span>
              <span className="mt-0.5 block text-xs font-bold text-ink">
                {result.wash_after.temperature}
              </span>
            </div>
            <div className="rounded-xl bg-denim-soft/70 p-2.5">
              <span className="block text-[10px] font-semibold uppercase text-denim/80">
                Sıkma
              </span>
              <span className="mt-0.5 block text-xs font-bold text-ink">
                {result.wash_after.spin}
              </span>
            </div>
          </div>
          {result.wash_after.note && (
            <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
              {result.wash_after.note}
            </p>
          )}
        </div>

        {/* Kuru Temizleme Uyarısı (varsa) */}
        {result.dry_clean_warning && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber/30 bg-amber-soft/80 p-3.5 text-xs leading-relaxed text-ink">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
            <p>{result.dry_clean_warning}</p>
          </div>
        )}

        {/* İsteğe Bağlı Açılır: Neden Böyle? (Tekstil Notu) */}
        {result.engineer_note && (
          <div className="glass-card overflow-hidden rounded-[22px] border border-white/80">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setShowEngineerNote((prev) => !prev);
              }}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <div className="flex items-center gap-2.5">
                <EngineerAvatar size="sm" />
                <div>
                  <span className="block text-xs font-bold text-ink">
                    Neden böyle? ({APP_CONFIG.expert.firstName}&apos;in Tekstil Notu)
                  </span>
                  <span className="block text-[11px] text-ink-subtle">
                    Kısa bilimsel açıklamayı görmek için dokun
                  </span>
                </div>
              </div>
              {showEngineerNote ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
              )}
            </button>
            {showEngineerNote && (
              <div className="border-t border-border-soft/70 bg-cream/60 px-4 py-3 text-xs leading-relaxed text-ink-muted">
                {result.engineer_note}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleReset}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border-soft bg-surface py-3.5 text-xs font-bold text-ink shadow-xs transition active:scale-[0.99]"
        >
          <RotateCcw className="h-4 w-4" />
          Başka Bir Leke Sor
        </button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
      />

      {/* Leke Fotoğrafı — Tek Tıkla Analiz */}
      <div className="glass-card rounded-[24px] border border-white/80 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-serif text-base font-semibold text-ink">
            Lekeyi Çek
          </p>
          {preparedImage && (
            <button
              type="button"
              onClick={() => setPreparedImage(null)}
              className="rounded-full bg-cream p-1.5 text-ink-muted hover:text-ink"
              aria-label="Fotoğrafı kaldır"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {preparedImage ? (
          <div className="mt-3 space-y-2.5 rounded-2xl border border-coral/25 bg-coral-soft/55 p-3">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preparedImage.thumbnailDataUrl}
                alt="Leke önizleme"
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-coral-dark">Hazır</p>
                <p className="text-[11px] text-ink-muted">
                  Seçim yapmadan hemen analiz edebilirsin.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleAnalyze}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-coral py-3 text-xs font-bold text-white shadow-sm transition hover:bg-coral-dark active:scale-[0.99] disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analiz Ediliyor...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Fotoğraftan Analiz Et
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isCompressing}
              onClick={() => {
                triggerHaptic(12);
                cameraInputRef.current?.click();
              }}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-coral py-3 text-xs font-bold text-white shadow-xs transition hover:bg-coral-dark"
            >
              <Camera className="h-4 w-4" />
              {isCompressing ? "Hazırlanıyor..." : "Kamera"}
            </button>
            <button
              type="button"
              disabled={isCompressing}
              onClick={() => {
                triggerHaptic(12);
                galleryInputRef.current?.click();
              }}
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-border-soft bg-surface py-3 text-xs font-bold text-ink transition hover:bg-cream"
            >
              <ImagePlus className="h-4 w-4" />
              Galeri
            </button>
          </div>
        )}
      </div>

      {/* Hızlı Leke Seçimi (Tek Satır Kaydırılabilir) */}
      <div className="glass-card rounded-[22px] border border-white/80 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-ink-muted">
            Veya Leke Seç
          </span>
          {(selectedStain || customStain.trim()) && (
            <span className="rounded-full bg-coral-soft px-2 py-0.5 text-[10px] font-bold text-coral-dark">
              {customStain.trim() || selectedStain}
            </span>
          )}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {STAIN_PRESETS.map((s) => {
            const active = !customStain.trim() && selectedStain === s.label;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setSelectedStain((prev) => (prev === s.label ? "" : s.label));
                  setCustomStain("");
                }}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-coral bg-coral text-white shadow-xs"
                    : "border-border-soft bg-surface text-ink hover:bg-cream"
                }`}
              >
                <span>{s.emoji}</span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={customStain}
          onChange={(e) => setCustomStain(e.target.value)}
          placeholder="Başka leke yaz (vişne, pas, mum...)"
          className="w-full rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
        />
      </div>

      {/* Aşamalı Açılım: Opsiyonel Kumaş, Renk & Süre */}
      <div className="glass-card overflow-hidden rounded-[20px] border border-white/80 shadow-2xs">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(8);
            setShowDetails((prev) => !prev);
          }}
          className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-ink">
            <span>Kumaş, Renk &amp; Süre</span>
            <span className="text-[10.5px] font-normal text-ink-subtle">
              (opsiyonel)
            </span>
            {(selectedFabric || selectedColor || stainAge) && (
              <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-bold text-sage">
                {[selectedFabric, selectedColor].filter(Boolean).join(" · ") ||
                  "Seçili"}
              </span>
            )}
          </span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4 text-ink-subtle" />
          ) : (
            <ChevronDown className="h-4 w-4 text-ink-subtle" />
          )}
        </button>

        {showDetails && (
          <div className="space-y-3 border-t border-border-soft/70 p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {FABRIC_PRESETS.map((f) => {
                const active = selectedFabric === f.label;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setSelectedFabric((prev) =>
                        prev === f.label ? "" : f.label
                      );
                    }}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? "border-sage bg-sage text-cream"
                        : "border-border-soft bg-surface text-ink"
                    }`}
                  >
                    <span>{f.emoji}</span>
                    <span>{f.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {COLOR_PRESETS.map((c) => {
                const active = selectedColor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setSelectedColor((prev) => (prev === c.id ? "" : c.id));
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? "border-sage bg-sage-soft text-sage-dark"
                        : "border-border-soft bg-surface text-ink"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: c.dot }}
                    />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setStainAge((prev) => (prev === "fresh" ? null : "fresh"))
                }
                className={`rounded-xl border py-1.5 text-[11px] font-semibold transition ${
                  stainAge === "fresh"
                    ? "border-coral bg-coral-soft text-coral-dark"
                    : "border-border-soft bg-surface text-ink-muted"
                }`}
              >
                ⏱ Taze
              </button>
              <button
                type="button"
                onClick={() =>
                  setStainAge((prev) => (prev === "dried" ? null : "dried"))
                }
                className={`rounded-xl border py-1.5 text-[11px] font-semibold transition ${
                  stainAge === "dried"
                    ? "border-coral bg-coral-soft text-coral-dark"
                    : "border-border-soft bg-surface text-ink-muted"
                }`}
              >
                🕰 Kurumuş
              </button>
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-terracotta/30 bg-terracotta-soft px-4 py-3 text-xs font-medium text-terracotta">
          {errorMsg}
        </div>
      )}

      <button
        type="button"
        disabled={isAnalyzing}
        onClick={handleAnalyze}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-coral py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-coral-dark active:scale-[0.99] disabled:opacity-60"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Güvenli Reçete Hazırlanıyor...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Acil Çıkarma Planını Göster
          </>
        )}
      </button>
    </div>
  );
}
