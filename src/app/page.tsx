"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BookmarkPlus,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FlaskConical,
  HelpCircle,
  Link2,
  Scale,
  SlidersHorizontal,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP } from "@/data/categories";
import { SAMPLE_LABEL_DEMOS, type SampleLabelDemo } from "@/data/sampleLabels";
import {
  compressLabelImage,
  type CompressedImagePayload,
} from "@/lib/imageCompressor";
import { triggerHaptic } from "@/lib/haptics";
import { storageService } from "@/services/storage/storageService";
import { useAuth } from "@/components/auth/AuthContext";
import { useStudioTheme } from "@/components/theme/ThemeContext";
import { useQuota } from "@/hooks/useQuota";
import { useProModal } from "@/components/monetization/ProModalContext";
import { openOnboardingTour } from "@/components/onboarding/OnboardingModal";
import { CategorySelector } from "@/components/scan/CategorySelector";
import { CameraCapture } from "@/components/scan/CameraCapture";
import { LinkAnalyzerCard } from "@/components/scan/LinkAnalyzerCard";
import {
  SensitivityChips,
  useSensitivities,
} from "@/components/scan/SensitivityChips";
import { ScannerLoading } from "@/components/scan/ScannerLoading";
import { EdgeCaseAlert } from "@/components/scan/EdgeCaseAlert";
import { AnalysisResultView } from "@/components/result/AnalysisResultView";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import type {
  AnalyzeLabelRequest,
  AnalyzeLabelResponse,
  AnalyzeUrlRequest,
  AnalyzeUrlResponse,
  GarmentCategoryId,
} from "@/types/analysis";
import type { ScanRecord } from "@/types/storage";

type ScanPhase = "idle" | "analyzing" | "result" | "edge_case";
type InputMode = "photo" | "link";

const MAX_FREE_GUEST_SCANS = 3;
const GUEST_SCANS_STORAGE_KEY = "label_hunter_guest_scans_used_v1";

function generateRecordId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `scan_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function parseOptionalPrice(raw: string): number | undefined {
  const cleaned = raw.replace(/[^\d]/g, "");
  if (!cleaned) return undefined;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0 || num > 10_000_000) return undefined;
  return Math.round(num);
}

export default function ScanHomePage() {
  const router = useRouter();
  const {
    user,
    isNativeApp,
    authError,
    needsExternalBrowser,
    standaloneUrl,
    signInWithGoogle,
  } = useAuth();
  const { theme } = useStudioTheme();
  const { hasCredits, consumeCredit } = useQuota();
  const { openProModal } = useProModal();
  const { selected: sensitivities, toggleSensitivity } = useSensitivities();

  const [inputMode, setInputMode] = useState<InputMode>("photo");
  const [selectedCategory, setSelectedCategory] =
    useState<GarmentCategoryId>("tshirt_shirt");
  const [priceInput, setPriceInput] = useState("");
  const [showOptionalFilters, setShowOptionalFilters] = useState(false);
  const [productUrl, setProductUrl] = useState("");
  const [pastedFabricText, setPastedFabricText] = useState("");
  const [showManualPaste, setShowManualPaste] = useState(false);
  const [linkNotice, setLinkNotice] = useState<string | null>(null);

  const [phase, setPhase] = useState<ScanPhase>("idle");
  const [analyzingMode, setAnalyzingMode] = useState<InputMode>("photo");
  const [preparedImage, setPreparedImage] =
    useState<CompressedImagePayload | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [edgeCaseMessage, setEdgeCaseMessage] = useState<string>("");
  const [currentRecord, setCurrentRecord] = useState<ScanRecord | null>(null);
  const [isDemoPreview, setIsDemoPreview] = useState(false);
  const [isSavedToCloud, setIsSavedToCloud] = useState(false);
  const [guestScansUsed, setGuestScansUsed] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(GUEST_SCANS_STORAGE_KEY);
      const parsed = raw ? Number(raw) : 0;
      if (!Number.isNaN(parsed) && parsed >= 0) {
        setGuestScansUsed(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const remainingGuestScans = Math.max(0, MAX_FREE_GUEST_SCANS - guestScansUsed);
  const effectiveHasCredits = user ? hasCredits : remainingGuestScans > 0;

  const incrementGuestScanCount = () => {
    const next = guestScansUsed + 1;
    setGuestScansUsed(next);
    try {
      window.localStorage.setItem(GUEST_SCANS_STORAGE_KEY, String(next));
    } catch {
      // ignore
    }
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFileSelected = async (file: File) => {
    setLocalError(null);
    setIsDemoPreview(false);
    setIsSavedToCloud(false);
    setIsCompressing(true);
    try {
      const compressed = await compressLabelImage(file);
      setPreparedImage(compressed);
      setPhase("idle");
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : "Görsel hazırlanırken bir sorun oluştu."
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleRunSampleDemo = (sample: SampleLabelDemo) => {
    triggerHaptic(15);
    setIsDemoPreview(true);
    setIsSavedToCloud(false);
    setSelectedCategory(sample.category);
    setCurrentRecord({
      id: sample.id,
      ownerId: user?.uid ?? "demo",
      createdAt: new Date().toISOString(),
      category: sample.category,
      customTitle: sample.title,
      priceTl: sample.analysis.price_evaluation?.price_tl,
      thumbnailDataUrl: "",
      analysis: sample.analysis,
      isFavorite: false,
    });
    setPhase("result");
    scrollToTop();
  };

  const ensureCanAnalyze = async () => {
    let activeUser = user;
    if (!activeUser && remainingGuestScans <= 0) {
      if (isNativeApp) {
        router.push("/profile");
        return { allowed: false as const, activeUser: null };
      }
      activeUser = await signInWithGoogle();
      if (!activeUser) return { allowed: false as const, activeUser: null };
    }
    if (activeUser && !hasCredits) {
      openProModal("quota_exhausted");
      return { allowed: false as const, activeUser };
    }
    return { allowed: true as const, activeUser };
  };

  const handleAnalyzePhoto = async () => {
    if (!preparedImage) return;

    const gate = await ensureCanAnalyze();
    if (!gate.allowed) return;
    const { activeUser } = gate;

    setLocalError(null);
    setIsDemoPreview(false);
    setIsSavedToCloud(false);
    setAnalyzingMode("photo");
    setPhase("analyzing");
    scrollToTop();

    const priceTl = parseOptionalPrice(priceInput);
    const payload: AnalyzeLabelRequest = {
      imageBase64: preparedImage.base64,
      mimeType: preparedImage.mimeType,
      category: selectedCategory,
      priceTl,
      sensitivities: sensitivities.length > 0 ? sensitivities : undefined,
    };

    try {
      const endpoint = `${APP_CONFIG.apiBaseUrl}/api/analyze-label`;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (activeUser) {
        const idToken = await activeUser.getIdToken();
        headers.Authorization = `Bearer ${idToken}`;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      let json: AnalyzeLabelResponse | null = null;
      try {
        json = (await response.json()) as AnalyzeLabelResponse;
      } catch {
        json = null;
      }

      if (!response.ok || !json?.success || !json.data) {
        setEdgeCaseMessage(
          json?.error ||
            (response.status === 504
              ? "Sunucu yanıtı zaman aşımına uğradı. Lütfen birazdan tekrar deneyin."
              : "Analiz tamamlanamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin.")
        );
        setPhase("edge_case");
        return;
      }

      const analysis = json.data;

      // Bulanık veya etiketsiz fotoğraf -> Hak KESİNLİKLE düşülmez
      if (!analysis.is_valid_label) {
        setEdgeCaseMessage(
          analysis.error_message ||
            "Etiket tam okunamadı. Lütfen etiketi düzleştirip biraz daha yakından ve net tekrar çekin."
        );
        setPhase("edge_case");
        return;
      }

      const newRecord: ScanRecord = {
        id: generateRecordId(),
        ownerId: activeUser?.uid ?? "",
        createdAt: new Date().toISOString(),
        category: selectedCategory,
        priceTl,
        thumbnailDataUrl: preparedImage.thumbnailDataUrl,
        analysis,
        isFavorite: false,
      };

      if (activeUser) {
        await storageService.saveScan(newRecord);
        setIsSavedToCloud(true);
        if (json.shouldDeductCredit) {
          await consumeCredit();
        }
      } else if (json.shouldDeductCredit) {
        incrementGuestScanCount();
      }

      setCurrentRecord(newRecord);
      setPhase("result");
      scrollToTop();
    } catch {
      setEdgeCaseMessage(
        "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin."
      );
      setPhase("edge_case");
    }
  };

  const handleAnalyzeUrl = async () => {
    const trimmedUrl = productUrl.trim();
    const trimmedText = showManualPaste ? pastedFabricText.trim() : "";
    if (!trimmedUrl && !trimmedText) return;

    const gate = await ensureCanAnalyze();
    if (!gate.allowed) return;
    const { activeUser } = gate;

    setLocalError(null);
    setLinkNotice(null);
    setIsDemoPreview(false);
    setIsSavedToCloud(false);
    setAnalyzingMode("link");
    setPhase("analyzing");
    scrollToTop();

    const priceTl = parseOptionalPrice(priceInput);
    const payload: AnalyzeUrlRequest = {
      url: trimmedUrl || undefined,
      pastedText: trimmedText || undefined,
      category: selectedCategory,
      priceTl,
      sensitivities: sensitivities.length > 0 ? sensitivities : undefined,
    };

    try {
      const endpoint = `${APP_CONFIG.apiBaseUrl}/api/analyze-url`;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (activeUser) {
        const idToken = await activeUser.getIdToken();
        headers.Authorization = `Bearer ${idToken}`;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      let json: AnalyzeUrlResponse | null = null;
      try {
        json = (await response.json()) as AnalyzeUrlResponse;
      } catch {
        json = null;
      }

      // Mağaza sayfası otomatik okumaya kapalıysa kullanıcıyı metin yapıştırmaya yönlendir (hak düşülmez)
      if (json && !json.success && json.requiresManualPaste) {
        setShowManualPaste(true);
        setLinkNotice(
          json.error ||
            "Bu mağaza otomatik okumaya izin vermiyor. Kumaş metnini aşağıya yapıştırarak hemen analiz edebilirsin."
        );
        if (json.extractedPriceTl && !priceInput) {
          setPriceInput(String(json.extractedPriceTl));
        }
        setPhase("idle");
        return;
      }

      if (!response.ok || !json?.success || !json.data) {
        setEdgeCaseMessage(
          json?.error ||
            (response.status === 504
              ? "Sunucu yanıtı zaman aşımına uğradı. Lütfen birazdan tekrar deneyin."
              : "Ürün linki analiz edilemedi. Kumaş bilgisini yapıştırarak tekrar deneyebilirsin.")
        );
        setPhase("edge_case");
        return;
      }

      const analysis = json.data;
      if (!analysis.is_valid_label) {
        setShowManualPaste(true);
        setLinkNotice(
          analysis.error_message ||
            "Metinde kumaş oranı bulunamadı. Ürün sayfasındaki materyal bölümünü kopyalayıp yapıştırabilirsin."
        );
        setPhase("idle");
        return;
      }

      const normalizedUrl =
        trimmedUrl && /^https?:\/\//i.test(trimmedUrl)
          ? trimmedUrl.slice(0, 500)
          : trimmedUrl
            ? `https://${trimmedUrl}`.slice(0, 500)
            : undefined;

      const resolvedPrice = priceTl ?? json.extractedPriceTl;
      const newRecord: ScanRecord = {
        id: generateRecordId(),
        ownerId: activeUser?.uid ?? "",
        createdAt: new Date().toISOString(),
        category: selectedCategory,
        customTitle: (json.extractedTitle || analysis.source_product_title || undefined)?.slice(
          0,
          80
        ),
        priceTl: resolvedPrice,
        sourceUrl: normalizedUrl,
        thumbnailDataUrl: "",
        analysis,
        isFavorite: false,
      };

      if (activeUser) {
        await storageService.saveScan(newRecord);
        setIsSavedToCloud(true);
        if (json.shouldDeductCredit) {
          await consumeCredit();
        }
      } else if (json.shouldDeductCredit) {
        incrementGuestScanCount();
      }

      setCurrentRecord(newRecord);
      setPhase("result");
      scrollToTop();
    } catch {
      setEdgeCaseMessage(
        "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin."
      );
      setPhase("edge_case");
    }
  };

  /** Misafir olarak taranan sonucu geçmişe kaydet */
  const handleSaveGuestResult = async () => {
    if (!currentRecord || isDemoPreview || isSavedToCloud) return;
    triggerHaptic(15);
    if (!user && isNativeApp) {
      router.push("/profile");
      return;
    }
    const signedUser = user ?? (await signInWithGoogle());
    if (!signedUser) return;
    const saved = await storageService.saveScan({
      ...currentRecord,
      ownerId: signedUser.uid,
    });
    setCurrentRecord(saved);
    setIsSavedToCloud(true);
  };

  const handleToggleFavorite = async () => {
    if (!currentRecord || isDemoPreview) return;
    triggerHaptic(12);
    if (!isSavedToCloud) {
      await handleSaveGuestResult();
      return;
    }
    const updated = await storageService.toggleFavorite(currentRecord.id);
    if (updated) {
      setCurrentRecord(updated);
    }
  };

  const handleResetAll = () => {
    setPreparedImage(null);
    setCurrentRecord(null);
    setEdgeCaseMessage("");
    setLocalError(null);
    setLinkNotice(null);
    setIsDemoPreview(false);
    setIsSavedToCloud(false);
    setPhase("idle");
    scrollToTop();
  };

  const categoryLabel = CATEGORY_MAP[selectedCategory]?.shortLabel ?? "Diğer";

  return (
    <AnimatePresence mode="wait">
      {phase === "analyzing" && (
        <motion.div
          key="analyzing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <ScannerLoading
            previewDataUrl={
              analyzingMode === "photo" ? preparedImage?.previewDataUrl : null
            }
            categoryLabel={categoryLabel}
            mode={analyzingMode}
          />
        </motion.div>
      )}

      {phase === "edge_case" && (
        <motion.div
          key="edge_case"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <EdgeCaseAlert
            message={edgeCaseMessage}
            previewDataUrl={
              analyzingMode === "photo" ? preparedImage?.previewDataUrl : undefined
            }
            onRetry={handleResetAll}
          />
        </motion.div>
      )}

      {phase === "result" && currentRecord && (
        <motion.div
          key="result"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="space-y-3"
        >
          {isDemoPreview && (
            <div className="flex items-center gap-2 rounded-2xl border border-amber/35 bg-amber-soft/95 px-3.5 py-2.5 text-xs font-semibold text-amber">
              <FlaskConical className="h-4 w-4 shrink-0" strokeWidth={1.85} />
              <span className="truncate">
                Örnek Demo Analizi · Tarama hakkınızdan düşülmedi
              </span>
            </div>
          )}

          {!isDemoPreview && !isSavedToCloud && (
            <button
              type="button"
              onClick={() => void handleSaveGuestResult()}
              className="glass-card flex w-full items-center justify-between gap-2 rounded-2xl border border-sage/30 px-4 py-3 text-left text-xs font-semibold text-ink transition hover:border-sage active:scale-[0.99]"
            >
              <span className="flex items-center gap-2">
                <BookmarkPlus className="h-4 w-4 text-sage" strokeWidth={1.85} />
                <span>Bu analizi Geçmişime kaydet</span>
              </span>
              <span className="rounded-full bg-sage-soft px-2.5 py-0.5 text-[10.5px] font-bold text-sage">
                Google ile Kaydet
              </span>
            </button>
          )}

          {!isDemoPreview && isSavedToCloud && !user && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-soft px-3.5 py-2 text-xs font-semibold text-emerald-brand">
              <Check className="h-4 w-4" strokeWidth={2} />
              <span>Geçmişine kaydedildi</span>
            </div>
          )}

          <AnalysisResultView
            analysis={currentRecord.analysis}
            category={currentRecord.category}
            customTitle={currentRecord.customTitle}
            sourceUrl={currentRecord.sourceUrl}
            isFavorite={currentRecord.isFavorite}
            onToggleFavorite={isDemoPreview ? undefined : handleToggleFavorite}
            onScanAnother={handleResetAll}
          />
        </motion.div>
      )}

      {phase === "idle" && (
        <motion.div
          key="idle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="space-y-3"
        >
          {/* Kompakt 1 Satırlık Başlık Şeridi */}
          {!preparedImage && (
            <section
              className={`relative overflow-hidden rounded-[22px] bg-gradient-to-br ${theme.heroGradient} px-4 py-3 text-cream shadow-sm`}
            >
              <div className="relative flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <EngineerAvatar size="sm" showVerified />
                  <div className="min-w-0">
                    <h1 className="truncate font-serif text-[17px] font-semibold leading-tight text-white">
                      Etiketi okut, gerçeği gör
                    </h1>
                    <p className="truncate text-[10.5px] text-cream/80">
                      {APP_CONFIG.expert.analysisLabel} · {APP_CONFIG.expert.fullName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    openOnboardingTour();
                  }}
                  aria-label="Nasıl çalışır?"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* Giriş Modu Seçici: Fotoğraf | Link */}
          {!preparedImage && (
            <div className="glass-card grid grid-cols-2 gap-1.5 rounded-2xl border border-white/80 p-1 shadow-xs">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setInputMode("photo");
                  setLocalError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                  inputMode === "photo"
                    ? "bg-coral text-white shadow-xs"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Camera className="h-4 w-4" strokeWidth={1.9} />
                <span>Fotoğraf</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setInputMode("link");
                  setLocalError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                  inputMode === "link"
                    ? "bg-coral text-white shadow-xs"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <Link2 className="h-4 w-4" strokeWidth={1.9} />
                <span>Ürün Linki</span>
              </button>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="space-y-2 rounded-2xl border border-amber/35 bg-amber-soft px-3.5 py-3 text-xs font-medium text-amber"
            >
              <p>{authError}</p>
              {needsExternalBrowser && standaloneUrl && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-sage underline underline-offset-4"
                >
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.85} />
                  <span>Tarayıcıda Aç</span>
                </a>
              )}
            </div>
          )}

          {localError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-terracotta/30 bg-terracotta-soft px-3.5 py-3 text-xs font-medium text-terracotta"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.85} />
              <span>{localError}</span>
            </div>
          )}

          {inputMode === "photo" || preparedImage ? (
            <CameraCapture
              preparedImage={preparedImage}
              isCompressing={isCompressing}
              hasCredits={effectiveHasCredits}
              onFileSelected={handleFileSelected}
              onAnalyze={() => void handleAnalyzePhoto()}
              onResetImage={() => setPreparedImage(null)}
              onNeedCredits={() =>
                user
                  ? openProModal("quota_exhausted")
                  : isNativeApp
                    ? router.push("/profile")
                    : void signInWithGoogle()
              }
            />
          ) : (
            <LinkAnalyzerCard
              url={productUrl}
              onUrlChange={(val) => {
                setProductUrl(val);
                if (linkNotice) setLinkNotice(null);
              }}
              pastedText={pastedFabricText}
              onPastedTextChange={setPastedFabricText}
              showManualPaste={showManualPaste}
              onToggleManualPaste={setShowManualPaste}
              noticeMessage={linkNotice}
              hasCredits={effectiveHasCredits}
              onAnalyze={() => void handleAnalyzeUrl()}
              onNeedCredits={() =>
                user
                  ? openProModal("quota_exhausted")
                  : isNativeApp
                    ? router.push("/profile")
                    : void signInWithGoogle()
              }
            />
          )}

          <CategorySelector
            value={selectedCategory}
            onChange={(cat) => {
              triggerHaptic(10);
              setSelectedCategory(cat);
            }}
          />

          {/* Aşamalı Açılım: Opsiyonel Fiyat & Hassasiyet */}
          <div className="glass-card overflow-hidden rounded-[20px] border border-white/80 shadow-2xs">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setShowOptionalFilters((prev) => !prev);
              }}
              className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-ink">
                <SlidersHorizontal className="h-3.5 w-3.5 text-sage" />
                <span>Fiyat &amp; Hassasiyet</span>
                {(priceInput || sensitivities.length > 0) && (
                  <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-bold text-sage">
                    {[
                      priceInput ? `${priceInput} TL` : null,
                      sensitivities.length > 0
                        ? `${sensitivities.length} seçili`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-ink-subtle transition-transform ${
                  showOptionalFilters ? "rotate-180" : ""
                }`}
              />
            </button>

            {showOptionalFilters && (
              <div className="space-y-3 border-t border-border-soft/70 px-3.5 pb-3.5 pt-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-soft text-amber">
                    <Tag className="h-4 w-4" strokeWidth={1.85} />
                  </div>
                  <div className="relative flex-1">
                    <label htmlFor="label-hunter-price-tl" className="sr-only">
                      Ürün Fiyatı (TL)
                    </label>
                    <input
                      id="label-hunter-price-tl"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={10000000}
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder="Fiyat (TL) — opsiyonel"
                      className="w-full rounded-xl border border-border-soft bg-white py-2 pl-3 pr-8 text-xs font-medium text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
                    />
                    {priceInput && (
                      <button
                        type="button"
                        onClick={() => setPriceInput("")}
                        aria-label="Fiyatı temizle"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-subtle hover:bg-linen hover:text-ink"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                </div>

                <SensitivityChips
                  selected={sensitivities}
                  onToggle={toggleSensitivity}
                />
              </div>
            )}
          </div>

          {/* Kompakt Alt Kısayollar: Kabin VS + Hızlı Demo */}
          {!preparedImage && (
            <div className="space-y-2.5">
              <Link
                href="/history?tab=compare"
                onClick={() => triggerHaptic(12)}
                className="glass-card flex items-center justify-between gap-2 rounded-[20px] border border-white/80 px-3.5 py-3 shadow-2xs transition hover:border-sage/45 active:scale-[0.99]"
              >
                <span className="flex items-center gap-2.5 text-xs font-bold text-ink">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-denim-soft text-denim">
                    <Scale className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                  <span>İki Ürünü Kıyasla (VS)</span>
                </span>
                <ChevronRight className="h-4 w-4 text-ink-subtle" />
              </Link>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <span className="flex shrink-0 items-center gap-1 text-[10.5px] font-bold text-ink-subtle">
                  <FlaskConical className="h-3.5 w-3.5 text-coral" />
                  Demo:
                </span>
                {SAMPLE_LABEL_DEMOS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleRunSampleDemo(sample)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3 py-1.5 text-[11px] font-semibold text-ink shadow-2xs transition hover:border-coral/50 active:scale-95"
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        sample.badgeTone === "good"
                          ? "bg-emerald-brand"
                          : "bg-terracotta"
                      }`}
                    />
                    <span>{sample.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
