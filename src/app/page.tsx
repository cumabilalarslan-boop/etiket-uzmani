"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ExternalLink, KeyRound } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP } from "@/data/categories";
import {
  compressLabelImage,
  type CompressedImagePayload,
} from "@/lib/imageCompressor";
import { storageService } from "@/services/storage/storageService";
import { useAuth } from "@/components/auth/AuthContext";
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
    sessionGeminiKey,
    setSessionGeminiKey,
    signInWithGoogle,
  } = useAuth();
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
  const [needsSessionKey, setNeedsSessionKey] = useState(false);
  const [draftApiKey, setDraftApiKey] = useState("");
  const [currentRecord, setCurrentRecord] = useState<ScanRecord | null>(null);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFileSelected = async (file: File) => {
    setLocalError(null);
    setNeedsSessionKey(false);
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

  const handleAnalyze = async (overrideKey?: string) => {
    if (!preparedImage) return;

    // Giriş yapılmadıysa tam kaydetme/analiz anında Google ile giriş iste (giriş duvarı yok)
    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) {
        return;
      }
    }

    if (!hasCredits) {
      openProModal("quota_exhausted");
      return;
    }

    const idToken = await activeUser.getIdToken();
    const activeKey = (overrideKey ?? sessionGeminiKey).trim();

    setLocalError(null);
    setNeedsSessionKey(false);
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
        Authorization: `Bearer ${idToken}`,
      };
      if (activeKey) {
        headers["x-gemini-api-key"] = activeKey;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const json = (await response.json()) as AnalyzeLabelResponse & {
        needsApiKey?: boolean;
      };

      if (json.needsApiKey) {
        setNeedsSessionKey(true);
        setPhase("idle");
        return;
      }

      if (!response.ok || !json.success || !json.data) {
        setEdgeCaseMessage(
          json.error ||
            "Analiz tamamlanamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin."
        );
        setPhase("edge_case");
        return;
      }

      const analysis = json.data;

      // Etiket bulanık veya alakasız fotoğraf -> Hak KESİNLİKLE düşülmez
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
        ownerId: activeUser.uid,
        createdAt: new Date().toISOString(),
        category: selectedCategory,
        thumbnailDataUrl: preparedImage.thumbnailDataUrl,
        analysis,
        isFavorite: false,
      };

      await storageService.saveScan(newRecord);
      if (json.shouldDeductCredit) {
        await consumeCredit();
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

  const handleToggleFavorite = async () => {
    if (!currentRecord) return;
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
    setNeedsSessionKey(false);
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
        >
          <AnalysisResultView
            analysis={currentRecord.analysis}
            category={currentRecord.category}
            customTitle={currentRecord.customTitle}
            isFavorite={currentRecord.isFavorite}
            onToggleFavorite={handleToggleFavorite}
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
          className="space-y-5"
        >
          {!preparedImage && (
            <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#164237] via-[#1D5B4C] to-[#25446E] p-5 text-cream shadow-[0_14px_30px_-14px_rgba(22,39,34,0.65)]">
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#D95338]/25 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 left-8 h-28 w-28 rounded-full bg-[#E09F3E]/20 blur-2xl" />
              <div className="relative space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F7D794]">
                  Label Hunter Studio
                </span>
                <h1 className="font-serif text-[24px] font-semibold leading-[1.18] tracking-tight text-white">
                  Etiketi okut, kumaşın gerçek kalitesini yakala.
                </h1>
                <p className="text-xs leading-relaxed text-cream/85">
                  Aynı kumaş bir yağmurlukta harikayken yazlık bir tişörtte terletebilir — önce
                  kategorini seç, gerisini tekstil mühendisine bırak.
                </p>
              </div>
            </section>
          )}

          <CategorySelector
            value={selectedCategory}
            onChange={setSelectedCategory}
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
                  <ExternalLink className="h-3.5 w-3.5" />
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
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{localError}</span>
            </div>
          )}

          {needsSessionKey && (
            <div
              role="alert"
              className="space-y-3 rounded-2xl border border-sage/35 bg-surface p-4 shadow-xs"
            >
              <div className="flex items-start gap-2.5">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                <div>
                  <h2 className="text-xs font-semibold text-ink">
                    Bu Oturum İçin Gemini API Anahtarı Girin
                  </h2>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                    Ücretsiz deneme ortamında sunucu kasa anahtarı etkinleştirilmediği için
                    anahtarınızı yalnızca bu tarayıcı oturumu boyunca bellekte tutarak hemen test
                    edebilirsiniz.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={draftApiKey}
                  onChange={(e) => setDraftApiKey(e.target.value)}
                  placeholder="AIza..."
                  className="flex-1 rounded-xl border border-border-soft bg-cream px-3 py-2 text-xs text-ink focus:border-sage focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = draftApiKey.trim();
                    if (!trimmed) return;
                    setSessionGeminiKey(trimmed);
                    void handleAnalyze(trimmed);
                  }}
                  className="shrink-0 rounded-xl bg-sage px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-sage-dark"
                >
                  Analiz Et
                </button>
              </div>
            </div>
          )}

          <CameraCapture
            preparedImage={preparedImage}
            isCompressing={isCompressing}
            hasCredits={hasCredits}
            onFileSelected={handleFileSelected}
            onAnalyze={() => void handleAnalyze()}
            onResetImage={() => setPreparedImage(null)}
            onNeedCredits={() => openProModal("quota_exhausted")}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
