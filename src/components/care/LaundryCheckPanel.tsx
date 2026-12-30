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
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  WashingMachine,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { COLOR_PRESETS, LAUNDRY_QUICK_ITEMS } from "@/data/carePresets";
import { CATEGORY_MAP } from "@/data/categories";
import { useAuth } from "@/components/auth/AuthContext";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import { useScanHistory } from "@/hooks/useScanHistory";
import {
  compressLabelImage,
  type CompressedImagePayload,
} from "@/lib/imageCompressor";
import { triggerHaptic } from "@/lib/haptics";
import type {
  LaundryCheckRequest,
  LaundryCheckResponse,
  LaundryCheckResult,
  LaundryGarmentInput,
} from "@/types/care";

function makeId(): string {
  return `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function LaundryCheckPanel() {
  const { user } = useAuth();
  const { scans } = useScanHistory();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<LaundryGarmentInput[]>([]);
  const [customLabel, setCustomLabel] = useState("");
  const [customColor, setCustomColor] = useState("Renkli / Desenli");
  const [customFabric, setCustomFabric] = useState("");
  const [preparedImage, setPreparedImage] =
    useState<CompressedImagePayload | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<LaundryCheckResult | null>(null);
  const [showEngineerNote, setShowEngineerNote] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);

  const addItem = (label: string, color: string, fabric: string) => {
    if (items.length >= 8) {
      setErrorMsg("Tek seferde en fazla 8 kıyafet ekleyebilirsin.");
      return;
    }
    triggerHaptic(10);
    setErrorMsg(null);
    setItems((prev) => [...prev, { id: makeId(), label, color, fabric }]);
  };

  const handleAddCustom = () => {
    const clean = customLabel.trim();
    if (!clean) return;
    addItem(clean, customColor, customFabric.trim() || "Belirtilmedi");
    setCustomLabel("");
    setCustomFabric("");
  };

  const removeItem = (id: string) => {
    triggerHaptic(8);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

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
    if (!preparedImage && items.length < 2) {
      setErrorMsg(
        "En az 2 kıyafet ekle veya çamaşır sepetinin fotoğrafını çek."
      );
      return;
    }

    triggerHaptic(15);
    setErrorMsg(null);
    setIsAnalyzing(true);
    setResult(null);
    setShowEngineerNote(false);

    const payload: LaundryCheckRequest = {
      imageBase64: preparedImage?.base64,
      mimeType: preparedImage?.mimeType,
      items: items.map(({ label, color, fabric }) => ({
        label,
        color,
        fabric,
      })),
    };

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (user) {
        const token = await user.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${APP_CONFIG.apiBaseUrl}/api/laundry-check`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      let json: LaundryCheckResponse | null = null;
      try {
        json = (await res.json()) as LaundryCheckResponse;
      } catch {
        json = null;
      }

      if (!res.ok || !json?.success || !json.data) {
        setErrorMsg(
          json?.error || "Çamaşır analizi tamamlanamadı. Lütfen tekrar deneyin."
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
    const verdictBadgeStyle =
      result.verdict === "Birlikte Yıkanabilir"
        ? "bg-emerald-soft text-emerald-brand border-emerald-brand/25"
        : result.verdict === "Dikkatli Ol — Önlem Al"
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

        {/* Ana Karar Kartı */}
        <div className="glass-card rounded-[26px] border border-white/80 p-5 shadow-sm">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${verdictBadgeStyle}`}
          >
            {result.can_wash_together ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            {result.verdict}
          </span>

          <h2 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-ink">
            {result.headline}
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
            {result.why_summary}
          </p>
        </div>

        {/* Risk Uyarıları */}
        {result.risk_alerts.length > 0 && (
          <div className="space-y-2">
            {result.risk_alerts.map((alert, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2.5 rounded-2xl border p-3.5 ${
                  alert.severity === "Yüksek"
                    ? "border-terracotta/30 bg-terracotta-soft/90"
                    : "border-amber/30 bg-amber-soft/85"
                }`}
              >
                <AlertTriangle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    alert.severity === "Yüksek"
                      ? "text-terracotta"
                      : "text-amber"
                  }`}
                />
                <div className="min-w-0">
                  <span
                    className={`text-[11px] font-extrabold uppercase tracking-wider ${
                      alert.severity === "Yüksek"
                        ? "text-terracotta"
                        : "text-amber"
                    }`}
                  >
                    {alert.type}
                  </span>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink">
                    {alert.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Makine Grupları */}
        <div className="space-y-3">
          {result.wash_groups.map((group, idx) => (
            <div
              key={idx}
              className="glass-card rounded-[24px] border border-white/80 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-bold text-sage-dark">
                  <WashingMachine className="h-4 w-4 text-sage" />
                  {group.group_name}
                </p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    group.softener_allowed
                      ? "bg-emerald-soft text-emerald-brand"
                      : "bg-terracotta-soft text-terracotta"
                  }`}
                >
                  {group.softener_allowed
                    ? "Yumuşatıcı olur"
                    : "Yumuşatıcı KULLANMA"}
                </span>
              </div>

              {/* Bu makineye girecek parçalar */}
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((itemName, itemIdx) => (
                  <span
                    key={itemIdx}
                    className="rounded-full border border-border-soft bg-cream px-2.5 py-1 text-xs font-semibold text-ink"
                  >
                    {itemName}
                  </span>
                ))}
              </div>

              {/* Makine Ayarları */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-sage-soft/65 p-2">
                  <span className="block text-[10px] font-semibold uppercase text-sage/80">
                    Program
                  </span>
                  <span className="mt-0.5 block text-xs font-bold text-ink">
                    {group.program}
                  </span>
                </div>
                <div className="rounded-xl bg-sage-soft/65 p-2">
                  <span className="block text-[10px] font-semibold uppercase text-sage/80">
                    Sıcaklık
                  </span>
                  <span className="mt-0.5 block text-xs font-bold text-ink">
                    {group.temperature}
                  </span>
                </div>
                <div className="rounded-xl bg-sage-soft/65 p-2">
                  <span className="block text-[10px] font-semibold uppercase text-sage/80">
                    Sıkma
                  </span>
                  <span className="mt-0.5 block text-xs font-bold text-ink">
                    {group.spin}
                  </span>
                </div>
              </div>

              <p className="text-xs text-ink-muted">
                <strong className="text-ink">Deterjan:</strong>{" "}
                {group.detergent_tip}
              </p>

              {group.extra_tips.length > 0 && (
                <ul className="space-y-1 border-t border-border-soft/70 pt-2.5">
                  {group.extra_tips.map((tip, tIdx) => (
                    <li
                      key={tIdx}
                      className="flex items-start gap-1.5 text-xs text-ink-muted"
                    >
                      <span className="text-sage">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {/* İsteğe Bağlı Açılır: Tekstil Notu */}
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
          Yeni Sepet Kontrol Et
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

      {/* Tek Fotoğrafla Sepet Kontrolü */}
      <div className="glass-card rounded-[24px] border border-white/80 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-serif text-base font-semibold text-ink">
            Sepeti Fotoğrafla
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
          <div className="mt-3 space-y-2.5 rounded-2xl border border-sage/25 bg-sage-soft/50 p-3">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preparedImage.thumbnailDataUrl}
                alt="Çamaşır sepeti önizleme"
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-sage-dark">Hazır</p>
                <p className="text-[11px] text-ink-muted">
                  Seçim yapmadan hemen kontrol edebilirsin.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleAnalyze}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sage py-3 text-xs font-bold text-cream shadow-sm transition hover:bg-sage-dark active:scale-[0.99] disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  İnceleniyor...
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
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-sage py-3 text-xs font-bold text-cream shadow-xs transition hover:bg-sage-dark"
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

      {/* Seçilen Sepet */}
      {items.length > 0 && (
        <div className="glass-card rounded-[22px] border border-sage/30 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-sage-dark">
              Sepet ({items.length}/8)
            </p>
            <button
              type="button"
              onClick={() => setItems([])}
              className="text-[11px] font-semibold text-ink-subtle hover:text-terracotta"
            >
              Temizle
            </button>
          </div>
          <ul className="space-y-1.5">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-soft bg-surface px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-ink">
                    {item.label}
                  </p>
                  <p className="text-[10.5px] text-ink-muted">
                    {item.color}
                    {item.fabric && item.fabric !== "Belirtilmedi"
                      ? ` · ${item.fabric}`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="rounded-lg p-1.5 text-ink-subtle hover:bg-terracotta-soft hover:text-terracotta"
                  aria-label="Parçayı çıkar"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Geçmişten 1 Tıkla Ekle */}
      {scans.length > 0 && (
        <div className="glass-card rounded-[20px] border border-white/80 p-3.5 space-y-2">
          <p className="text-[11px] font-bold text-ink-muted">Geçmişten Ekle</p>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {scans.slice(0, 6).map((scan) => {
              const catLabel =
                CATEGORY_MAP[scan.category]?.shortLabel || "Kıyafet";
              const title =
                scan.customTitle ||
                scan.analysis.source_product_title ||
                catLabel;
              const fabricSummary = scan.analysis.fibers
                .slice(0, 2)
                .map((f) => `%${f.percentage} ${f.name}`)
                .join(", ");
              return (
                <button
                  key={scan.id}
                  type="button"
                  onClick={() =>
                    addItem(title, "Renkli / Desenli", fabricSummary || catLabel)
                  }
                  className="flex shrink-0 items-center gap-1 rounded-full border border-sage/25 bg-sage-soft/50 px-3 py-1.5 text-[11px] font-semibold text-sage-dark transition hover:bg-sage-soft"
                >
                  <Plus className="h-3 w-3 shrink-0" />
                  <span className="max-w-[130px] truncate">{title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Hızlı Ekle (Tek Satır Kaydırılabilir) */}
      <div className="glass-card rounded-[22px] border border-white/80 p-3.5 space-y-2.5">
        <p className="text-[11px] font-bold text-ink-muted">Veya Hızlı Ekle</p>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {LAUNDRY_QUICK_ITEMS.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => addItem(q.label, q.color, q.fabric)}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border-soft bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-sage hover:bg-sage-soft/50"
            >
              <span>{q.emoji}</span>
              <span>{q.label}</span>
              <Plus className="h-3 w-3 text-sage" />
            </button>
          ))}
        </div>

        {/* Aşamalı Açılım: Özel Kıyafet Yaz */}
        <div className="border-t border-border-soft/70 pt-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              setShowCustomForm((prev) => !prev);
            }}
            className="flex w-full items-center justify-between py-1 text-xs font-semibold text-sage"
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span>Listede olmayan kıyafet yaz</span>
            </span>
            {showCustomForm ? (
              <ChevronUp className="h-4 w-4 text-ink-subtle" />
            ) : (
              <ChevronDown className="h-4 w-4 text-ink-subtle" />
            )}
          </button>

          {showCustomForm && (
            <div className="mt-2 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="Kıyafet (örn: Kırmızı elbise)"
                  className="col-span-2 rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
                />
                <select
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="rounded-xl border border-border-soft bg-surface px-2.5 py-2 text-xs font-medium text-ink focus:border-sage focus:outline-none"
                >
                  {COLOR_PRESETS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={customFabric}
                  onChange={(e) => setCustomFabric(e.target.value)}
                  placeholder="Kumaş (opsiyonel)"
                  className="rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
                />
              </div>
              <button
                type="button"
                disabled={!customLabel.trim()}
                onClick={handleAddCustom}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-sage/30 bg-sage-soft/70 py-2 text-xs font-bold text-sage-dark transition hover:bg-sage-soft disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                Sepete Ekle
              </button>
            </div>
          )}
        </div>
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
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage py-3.5 text-sm font-bold text-cream shadow-md transition hover:bg-sage-dark active:scale-[0.99] disabled:opacity-60"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Makine Planı Hazırlanıyor...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Birlikte Yıkanır mı? Kontrol Et
          </>
        )}
      </button>
    </div>
  );
}
