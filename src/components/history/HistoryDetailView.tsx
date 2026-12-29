"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Pencil, Trash2 } from "lucide-react";
import { AnalysisResultView } from "@/components/result/AnalysisResultView";
import type { ScanRecord } from "@/types/storage";

interface HistoryDetailViewProps {
  record: ScanRecord;
  onBack: () => void;
  onToggleFavorite: (id: string) => Promise<void>;
  onUpdateTitle: (id: string, title: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function formatDateTR(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function HistoryDetailView({
  record,
  onBack,
  onToggleFavorite,
  onUpdateTitle,
  onDelete,
}: HistoryDetailViewProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(record.customTitle ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveTitle = async () => {
    await onUpdateTitle(record.id, draftTitle);
    setIsEditingTitle(false);
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3500);
      return;
    }
    await onDelete(record.id);
    onBack();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      className="space-y-4"
    >
      {/* Üst Geri Dönüş Çubuğu */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-sage/40 active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-sage" />
          <span>Geçmişe Dön</span>
        </button>

        <span className="text-[11px] font-medium text-ink-subtle">
          {formatDateTR(record.createdAt)}
        </span>
      </div>

      {/* Etiket Önizleme & Özel Ürün Adı */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-border-soft bg-surface p-3.5">
        {record.thumbnailDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={record.thumbnailDataUrl}
            alt="Taranan etiket"
            className="h-14 w-14 shrink-0 rounded-xl border border-border-soft object-cover bg-linen"
          />
        )}

        <div className="min-w-0 flex-1">
          {isEditingTitle ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSaveTitle();
                }}
                placeholder="Örn: Mavi Keten Gömlek"
                maxLength={60}
                autoFocus
                className="w-full rounded-xl border border-sage bg-cream px-2.5 py-1.5 text-xs font-medium text-ink focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveTitle}
                aria-label="Kaydet"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage text-cream"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Ürün Notu
                </p>
                <p className="truncate text-sm font-semibold text-ink">
                  {record.customTitle || "İsimsiz Kıyafet (Not eklemek için dokunun)"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(record.customTitle ?? "");
                  setIsEditingTitle(true);
                }}
                aria-label="Ürün adını düzenle"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cream text-ink-muted hover:text-ink border border-border-soft"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 360 Derece Analiz Sonucu + Story Paylaşımı */}
      <AnalysisResultView
        analysis={record.analysis}
        category={record.category}
        customTitle={record.customTitle}
        sourceUrl={record.sourceUrl}
        isFavorite={record.isFavorite}
        onToggleFavorite={() => void onToggleFavorite(record.id)}
        extraActions={
          <button
            type="button"
            onClick={handleDelete}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold transition ${
              confirmDelete
                ? "border-terracotta bg-terracotta text-cream"
                : "border-terracotta/25 bg-terracotta-soft/45 text-terracotta hover:bg-terracotta-soft"
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>
              {confirmDelete
                ? "Silmeyi onaylamak için tekrar dokunun"
                : "Bu Analiz Kaydını Sil"}
            </span>
          </button>
        }
      />
    </motion.div>
  );
}
