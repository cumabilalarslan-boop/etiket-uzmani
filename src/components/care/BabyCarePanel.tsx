"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Baby,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  ImagePlus,
  Loader2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  WashingMachine,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { BABY_AGE_PRESETS, BABY_QUICK_TOPICS } from "@/data/carePresets";
import { useAuth } from "@/components/auth/AuthContext";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import {
  compressLabelImage,
  type CompressedImagePayload,
} from "@/lib/imageCompressor";
import { triggerHaptic } from "@/lib/haptics";
import type {
  BabyAgeGroup,
  BabyCareRequest,
  BabyCareResponse,
  BabyCareResult,
} from "@/types/care";

export function BabyCarePanel() {
  const { user } = useAuth();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [customTopic, setCustomTopic] = useState<string>("");
  const [ageGroup, setAgeGroup] = useState<BabyAgeGroup | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const [preparedImage, setPreparedImage] =
    useState<CompressedImagePayload | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<BabyCareResult | null>(null);
  const [showEngineerNote, setShowEngineerNote] = useState(false);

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
    const effectiveTopic = customTopic.trim() || selectedTopic;
    if (!effectiveTopic && !preparedImage) {
      setErrorMsg("Fotoğraf çekin veya aşağıdan bir bebek konusu seçin.");
      return;
    }

    triggerHaptic(15);
    setErrorMsg(null);
    setIsAnalyzing(true);
    setResult(null);
    setShowEngineerNote(false);

    const payload: BabyCareRequest = {
      imageBase64: preparedImage?.base64,
      mimeType: preparedImage?.mimeType,
      ageGroup: ageGroup || undefined,
      topic: effectiveTopic || undefined,
    };

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (user) {
        const token = await user.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${APP_CONFIG.apiBaseUrl}/api/baby-care`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      let json: BabyCareResponse | null = null;
      try {
        json = (await res.json()) as BabyCareResponse;
      } catch {
        json = null;
      }

      if (!res.ok || !json?.success || !json.data) {
        setErrorMsg(
          json?.error ||
            "Bebek analizi şu an tamamlanamadı. Lütfen tekrar deneyin."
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
    const verdictStyle =
      result.verdict === "Bebek Cildi İçin Güvenli"
        ? "bg-emerald-soft text-emerald-brand border-emerald-brand/25"
        : result.verdict === "Dikkatli Kullanım — Önlem Al"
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

        {/* Karar & Güvenlik Puanı */}
        <div className="glass-card rounded-[26px] border border-white/80 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
              {result.detected_item}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${verdictStyle}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {result.safety_score}/10 · {result.verdict}
            </span>
          </div>

          <h2 className="mt-2 font-serif text-xl font-semibold leading-snug text-ink">
            {result.headline}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {result.skin_summary}
          </p>
        </div>

        {/* Risk Uyarıları (Varsa) */}
        {result.hazard_flags.length > 0 && (
          <div className="space-y-2">
            {result.hazard_flags.map((flag, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs leading-relaxed ${
                  flag.severity === "Yüksek"
                    ? "border-terracotta/30 bg-terracotta-soft/85 text-ink"
                    : "border-amber/30 bg-amber-soft/80 text-ink"
                }`}
              >
                {flag.severity === "Yüksek" ? (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                )}
                <div>
                  <span className="font-extrabold">{flag.category}: </span>
                  <span>{flag.message}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Kimyasalsız Bebek Yıkama Ayarı */}
        <div className="glass-card rounded-[24px] border border-white/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-denim">
              <WashingMachine className="h-4 w-4" />
              Bebek Yıkama Ayarı
            </p>
            <span className="rounded-full bg-terracotta-soft px-2.5 py-0.5 text-[10px] font-extrabold text-terracotta">
              ✕ Yumuşatıcı Yok
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-denim-soft/70 p-2.5">
              <span className="block text-[10px] font-semibold uppercase text-denim/80">
                Program
              </span>
              <span className="mt-0.5 block text-xs font-bold text-ink">
                {result.wash_protocol.program}
              </span>
            </div>
            <div className="rounded-xl bg-denim-soft/70 p-2.5">
              <span className="block text-[10px] font-semibold uppercase text-denim/80">
                Isı
              </span>
              <span className="mt-0.5 block text-xs font-bold text-ink">
                {result.wash_protocol.temperature}
              </span>
            </div>
            <div className="rounded-xl bg-denim-soft/70 p-2.5">
              <span className="block text-[10px] font-semibold uppercase text-denim/80">
                Durulama
              </span>
              <span className="mt-0.5 block text-xs font-bold text-ink">
                {result.wash_protocol.rinse}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-ink-muted">
            <p>
              <strong className="text-ink">Deterjan: </strong>
              {result.wash_protocol.detergent}
            </p>
            {result.wash_protocol.ironing_tip && (
              <p>
                <strong className="text-ink">Ütü: </strong>
                {result.wash_protocol.ironing_tip}
              </p>
            )}
          </div>
        </div>

        {/* Kimyasalsız Bebek Leke Planı (Varsa) */}
        {result.stain_plan && (
          <div className="glass-card rounded-[24px] border border-white/80 p-4 space-y-3">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sage">
              <Droplets className="h-4 w-4" />
              Kimyasalsız Leke Planı
            </p>

            <div className="rounded-2xl border border-sage/20 bg-sage-soft/70 p-3 text-xs font-medium leading-relaxed text-ink">
              <strong className="block text-[11px] uppercase tracking-wider text-sage-dark">
                İlk Adım
              </strong>
              {result.stain_plan.first_step}
            </div>

            {result.stain_plan.safe_ingredients.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {result.stain_plan.safe_ingredients.map((item, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-border-soft bg-cream px-2.5 py-1 text-[11px] font-semibold text-ink"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}

            <ol className="space-y-2">
              {result.stain_plan.steps.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 rounded-xl bg-white/80 p-2.5 text-xs leading-relaxed text-ink"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage text-[10px] font-bold text-cream">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            {result.stain_plan.avoid.length > 0 && (
              <div className="rounded-xl border border-terracotta/25 bg-terracotta-soft/70 p-3 space-y-1">
                <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-terracotta">
                  Bebek Kıyafetinde Kullanma
                </span>
                {result.stain_plan.avoid.map((a, i) => (
                  <p key={i} className="text-xs text-ink">
                    ✕ {a}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Açılır Tekstil Mühendisi Notu */}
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

        <p className="px-2 text-center text-[10.5px] leading-snug text-ink-subtle">
          Tekstil güvenliği rehberidir; cilt reaksiyonu veya alerji durumunda çocuk doktorunuza danışın.
        </p>

        <button
          type="button"
          onClick={handleReset}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border-soft bg-surface py-3.5 text-xs font-bold text-ink shadow-xs transition active:scale-[0.99]"
        >
          <RotateCcw className="h-4 w-4" />
          Yeni Bebek Kontrolü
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

      {/* Fotoğraf — Tek Tıkla Bebek Güvenlik veya Leke Kontrolü */}
      <div className="glass-card rounded-[24px] border border-white/80 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-denim-soft text-denim">
              <Baby className="h-4 w-4" />
            </span>
            <p className="font-serif text-base font-semibold text-ink">
              Etiket veya Lekeyi Çek
            </p>
          </div>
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
          <div className="mt-3 space-y-2.5 rounded-2xl border border-denim/25 bg-denim-soft/55 p-3">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preparedImage.thumbnailDataUrl}
                alt="Bebek ürünü önizleme"
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-denim">Hazır</p>
                <p className="text-[11px] text-ink-muted">
                  Seçim yapmadan hemen kontrol edebilirsin.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleAnalyze}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-denim py-3 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Kontrol Ediliyor...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Fotoğraftan Kontrol Et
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
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-denim py-3 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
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

      {/* Hızlı Bebek Konusu (Tek Satır Kaydırılabilir) */}
      <div className="glass-card rounded-[22px] border border-white/80 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-ink-muted">
            Veya Hızlı Seç
          </span>
          {(selectedTopic || customTopic.trim()) && (
            <span className="rounded-full bg-denim-soft px-2 py-0.5 text-[10px] font-bold text-denim">
              {customTopic.trim() || selectedTopic}
            </span>
          )}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {BABY_QUICK_TOPICS.map((item) => {
            const active = !customTopic.trim() && selectedTopic === item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setSelectedTopic((prev) =>
                    prev === item.label ? "" : item.label
                  );
                  setCustomTopic("");
                }}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-denim bg-denim text-white shadow-xs"
                    : "border-border-soft bg-surface text-ink hover:bg-cream"
                }`}
              >
                <span>{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={customTopic}
          onChange={(e) => setCustomTopic(e.target.value)}
          placeholder="Kumaş veya leke yaz (%60 pamuk %40 polyester, havuç...)"
          className="w-full rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-denim focus:outline-none"
        />
      </div>

      {/* Opsiyonel Yaş Grubu (Aşamalı Açılım) */}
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
            <span>Bebek Yaşı</span>
            <span className="text-[10.5px] font-normal text-ink-subtle">
              (opsiyonel)
            </span>
            {ageGroup && (
              <span className="rounded-full bg-denim-soft px-2 py-0.5 text-[10px] font-bold text-denim">
                {ageGroup}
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
          <div className="grid grid-cols-3 gap-1.5 border-t border-border-soft/70 p-3.5">
            {BABY_AGE_PRESETS.map((a) => {
              const active = ageGroup === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setAgeGroup((prev) => (prev === a.id ? null : a.id));
                  }}
                  className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-semibold transition ${
                    active
                      ? "border-denim bg-denim text-white"
                      : "border-border-soft bg-surface text-ink"
                  }`}
                >
                  <span>{a.emoji}</span>
                  <span>{a.label}</span>
                </button>
              );
            })}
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
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-denim py-3.5 text-sm font-bold text-white shadow-md transition hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Güvenlik Kontrolü Yapılıyor...
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4" />
            Bebek Güvenliğini Kontrol Et
          </>
        )}
      </button>

      <p className="px-2 text-center text-[10.5px] leading-snug text-ink-subtle">
        Tekstil güvenliği rehberidir; cilt reaksiyonu veya alerji durumunda çocuk doktorunuza danışın.
      </p>
    </div>
  );
}
