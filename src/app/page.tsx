"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  ExternalLink,
  FlaskConical,
  Palette,
  Sparkles,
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
import { CategorySelector } from "@/components/scan/CategorySelector";
import { CameraCapture } from "@/components/scan/CameraCapture";
import { ScannerLoading } from "@/components/scan/ScannerLoading";
import { EdgeCaseAlert } from "@/components/scan/EdgeCaseAlert";
import { AnalysisResultView } from "@/components/result/AnalysisResultView";
import type {
  AnalyzeLabelRequest,
  AnalyzeLabelResponse,
  GarmentCategoryId,
} from "@/types/analysis";
import type { ScanRecord } from "@/types/storage";

type ScanPhase = "idle" | "analyzing" | "result" | "edge_case";

const MAX_FREE_GUEST_SCANS = 3;
const GUEST_SCANS_STORAGE_KEY = "label_hunter_guest_scans_used_v1";

function generateRecordId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `scan_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function ScanHomePage() {
  const {
    user,
    authError,
    needsExternalBrowser,
    standaloneUrl,
    signInWithGoogle,
  } = useAuth();
  const { theme, openThemePicker } = useStudioTheme();
  const { hasCredits, consumeCredit } = useQuota();
  const { openProModal } = useProModal();

  const [selectedCategory, setSelectedCategory] =
    useState<GarmentCategoryId>("tshirt_shirt");
  const [phase, setPhase] = useState<ScanPhase>("idle");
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
      thumbnailDataUrl: "",
      analysis: sample.analysis,
      isFavorite: false,
    });
    setPhase("result");
    scrollToTop();
  };

  const handleAnalyze = async () => {
    if (!preparedImage) return;

    // İlk 3 tarama tamamen üyeliksiz yapılabilir; 3 sonrası Google ile giriş + 5 ücretsiz hak
    let activeUser = user;
    if (!activeUser && remainingGuestScans <= 0) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }

    if (activeUser && !hasCredits) {
      openProModal("quota_exhausted");
      return;
    }

    setLocalError(null);
    setIsDemoPreview(false);
    setIsSavedToCloud(false);
    setPhase("analyzing");
    scrollToTop();

    const payload: AnalyzeLabelRequest = {
      imageBase64: preparedImage.base64,
      mimeType: preparedImage.mimeType,
      category: selectedCategory,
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

      const json = (await response.json()) as AnalyzeLabelResponse;

      if (!response.ok || !json.success || !json.data) {
        setEdgeCaseMessage(
          json.error ||
            "Analiz tamamlanamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin."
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

  /** Misafir olarak taranan sonucu tek tıkla Google girişiyle geçmişe kaydet */
  const handleSaveGuestResult = async () => {
    if (!currentRecord || isDemoPreview || isSavedToCloud) return;
    triggerHaptic(15);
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
    setIsDemoPreview(false);
    setIsSavedToCloud(false);
    setPhase("idle");
    scrollToTop();
  };

  const categoryLabel = CATEGORY_MAP[selectedCategory]?.shortLabel ?? "Diğer";

  return (
    <AnimatePresence mode="wait">
      {phase === "analyzing" && preparedImage && (
        <motion.div
          key="analyzing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <ScannerLoading
            previewDataUrl={preparedImage.previewDataUrl}
            categoryLabel={categoryLabel}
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
            previewDataUrl={preparedImage?.previewDataUrl}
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
          className="space-y-4"
        >
          {!preparedImage && (
            <section
              className={`relative overflow-hidden rounded-[26px] bg-gradient-to-br ${theme.heroGradient} p-5 text-cream shadow-[0_14px_30px_-14px_rgba(22,39,34,0.65)] transition-all duration-500`}
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#D95338]/25 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 left-8 h-28 w-28 rounded-full bg-[#E09F3E]/25 blur-2xl" />
              <div className="relative space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F7D794]">
                    <Sparkles className="h-3 w-3" strokeWidth={1.9} />
                    <span>
                      {theme.id === "newyear"
                        ? "Yılbaşı Özel · Label Hunter"
                        : "Label Hunter Studio"}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(12);
                      openThemePicker();
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-white/25"
                  >
                    <Palette className="h-3 w-3" strokeWidth={1.85} />
                    <span>{theme.label}</span>
                  </button>
                </div>

                <h1 className="font-serif text-[23px] font-semibold leading-[1.18] tracking-tight text-white">
                  {theme.id === "newyear"
                    ? "Yılbaşı alışverişinde etiketi okut, gerçek kaliteyi yakala."
                    : "Etiketi okut, kumaşın gerçek kalitesini yakala."}
                </h1>
                <p className="text-xs leading-relaxed text-cream/85">
                  {!user && remainingGuestScans > 0
                    ? `Üye olmadan ${remainingGuestScans} ücretsiz tarama hakkın hazır — kategorini seç ve etiketi çek.`
                    : "Önce kategorini seç, etiketi çek — kumaşın gerçek kalitesini 3 saniyede gör."}
                </p>
              </div>
            </section>
          )}

          <CategorySelector
            value={selectedCategory}
            onChange={(cat) => {
              triggerHaptic(10);
              setSelectedCategory(cat);
            }}
            compact={Boolean(preparedImage)}
          />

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
                  <span>Open in Browser to Sign In</span>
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

          <CameraCapture
            preparedImage={preparedImage}
            isCompressing={isCompressing}
            hasCredits={effectiveHasCredits}
            onFileSelected={handleFileSelected}
            onAnalyze={() => void handleAnalyze()}
            onResetImage={() => setPreparedImage(null)}
            onNeedCredits={() =>
              user ? openProModal("quota_exhausted") : void signInWithGoogle()
            }
          />

          {!preparedImage && (
            <section className="glass-card space-y-2.5 rounded-[24px] border border-white/80 p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <FlaskConical className="h-3.5 w-3.5 text-coral" strokeWidth={1.85} />
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink">
                    Yanında Etiket Yok mu? Hemen Dene
                  </h2>
                </div>
                <span className="text-[10px] font-semibold text-emerald-brand">
                  Ücretsiz Demo
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SAMPLE_LABEL_DEMOS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleRunSampleDemo(sample)}
                    className="flex flex-col items-start rounded-2xl border border-border-soft bg-white/95 p-3 text-left transition hover:border-coral/50 active:scale-[0.98]"
                  >
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        sample.badgeTone === "good"
                          ? "bg-emerald-soft text-emerald-brand"
                          : "bg-terracotta-soft text-terracotta"
                      }`}
                    >
                      {sample.badgeText}
                    </span>
                    <span className="mt-1.5 font-serif text-sm font-semibold text-ink">
                      {sample.title}
                    </span>
                    <span className="mt-0.5 text-[11px] text-ink-muted">
                      {sample.subtitle}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
