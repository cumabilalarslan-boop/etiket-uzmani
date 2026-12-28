"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { CATEGORY_MAP } from "@/data/categories";
import {
  compressLabelImage,
  type CompressedImagePayload,
} from "@/lib/imageCompressor";
import { storageService } from "@/services/storage/storageService";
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

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleFileSelected = async (file: File) => {
    setLocalError(null);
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

  const handleAnalyze = async () => {
    if (!preparedImage) return;
    if (!hasCredits) {
      openProModal("quota_exhausted");
      return;
    }

    setLocalError(null);
    setPhase("analyzing");
    scrollToTop();

    const payload: AnalyzeLabelRequest = {
      imageBase64: preparedImage.base64,
      mimeType: preparedImage.mimeType,
      category: selectedCategory,
    };

    try {
      const endpoint = `${APP_CONFIG.apiBaseUrl}/api/analyze-label`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

      // Etiket bulanık veya alakasız fotoğraf -> Hak KESİNLİKLE düşülmez
      if (!analysis.is_valid_label) {
        setEdgeCaseMessage(
          analysis.error_message ||
            "Etiket tam okunamadı. Lütfen etiketi düzleştirip biraz daha yakından ve net tekrar çekin."
        );
        setPhase("edge_case");
        return;
      }

      // Geçerli analiz -> Geçmişe kaydet ve hak düş
      const newRecord: ScanRecord = {
        id: generateRecordId(),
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
            <section className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sage">
                Tekstil Mühendisi Analizi
              </p>
              <h1 className="font-serif text-[26px] font-semibold leading-[1.18] tracking-tight text-ink">
                Etiketi okutun, kumaşın gerçek kalitesini öğrenin.
              </h1>
              <p className="text-xs leading-relaxed text-ink-muted">
                Önce ürün türünü seçin — çünkü aynı kumaş bir yağmurlukta harikayken yazlık bir
                tişörtte terletebilir.
              </p>
            </section>
          )}

          {/* Bağlam Seçici — fotoğraf öncesi tam görünüm, fotoğraf sonrası kompakt değiştirici */}
          <CategorySelector
            value={selectedCategory}
            onChange={setSelectedCategory}
            compact={Boolean(preparedImage)}
          />

          {/* İstemci tarafı sıkıştırma/dosya uyarısı */}
          {localError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-terracotta/30 bg-terracotta-soft px-3.5 py-3 text-xs font-medium text-terracotta"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{localError}</span>
            </div>
          )}

          {/* Kamera & Galeri Yakalama Kartı */}
          <CameraCapture
            preparedImage={preparedImage}
            isCompressing={isCompressing}
            hasCredits={hasCredits}
            onFileSelected={handleFileSelected}
            onAnalyze={handleAnalyze}
            onResetImage={() => setPreparedImage(null)}
            onNeedCredits={() => openProModal("quota_exhausted")}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
