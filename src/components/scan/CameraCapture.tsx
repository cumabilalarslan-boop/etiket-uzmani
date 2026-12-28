"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Camera, ImagePlus, Lightbulb, RotateCcw, Sparkles, CheckCircle2 } from "lucide-react";
import type { CompressedImagePayload } from "@/lib/imageCompressor";

interface CameraCaptureProps {
  preparedImage: CompressedImagePayload | null;
  isCompressing: boolean;
  hasCredits: boolean;
  onFileSelected: (file: File) => void;
  onAnalyze: () => void;
  onResetImage: () => void;
  onNeedCredits: () => void;
}

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = Math.round(bytes / 1024);
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function CameraCapture({
  preparedImage,
  isCompressing,
  hasCredits,
  onFileSelected,
  onAnalyze,
  onResetImage,
  onNeedCredits,
}: CameraCaptureProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Aynı dosya tekrar seçilebilsin diye değeri sıfırla
    e.target.value = "";
    if (file) {
      onFileSelected(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const triggerCamera = () => {
    if (!hasCredits) {
      onNeedCredits();
      return;
    }
    cameraInputRef.current?.click();
  };

  const triggerGallery = () => {
    if (!hasCredits) {
      onNeedCredits();
      return;
    }
    galleryInputRef.current?.click();
  };

  return (
    <section className="space-y-3" aria-label="Etiket fotoğrafı yükleme">
      {/* Gizli dosya girdileri: biri doğrudan arka kamera, diğeri galeri */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
        aria-hidden="true"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        onChange={handleInputChange}
        className="hidden"
        aria-hidden="true"
      />

      {!preparedImage ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative overflow-hidden rounded-[28px] border bg-surface p-5 shadow-[0_2px_12px_rgba(26,26,26,0.04)] transition ${
            isDragging ? "border-sage bg-sage-soft/30" : "border-border-soft"
          }`}
        >
          {/* Köşe kadraj işaretleri */}
          <div className="pointer-events-none absolute left-4 top-4 h-4 w-4 rounded-tl-md border-l-2 border-t-2 border-sage/35" />
          <div className="pointer-events-none absolute right-4 top-4 h-4 w-4 rounded-tr-md border-r-2 border-t-2 border-sage/35" />
          <div className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-sage/35" />
          <div className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-sage/35" />

          <div className="flex flex-col items-center py-4 text-center">
            <button
              type="button"
              onClick={triggerCamera}
              disabled={isCompressing}
              className="group relative flex h-20 w-20 items-center justify-center rounded-[24px] bg-sage text-cream shadow-md transition hover:bg-sage-dark active:scale-95 disabled:opacity-60"
              aria-label="Kamerayla etiketi çek"
            >
              <Camera className="h-9 w-9 transition group-hover:scale-105" strokeWidth={1.85} />
            </button>

            <h2 className="mt-4 font-serif text-xl font-semibold tracking-tight text-ink">
              {isCompressing ? "Fotoğraf optimize ediliyor..." : "Etiketi Çek veya Yükle"}
            </h2>
            <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-ink-muted">
              İçerik oranları ve yıkama sembolleri tek karede görünecek şekilde çekin.
            </p>

            {/* Ana & ikincil aksiyonlar */}
            <div className="mt-5 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={triggerCamera}
                disabled={isCompressing}
                className="flex items-center justify-center gap-2 rounded-2xl bg-sage px-4 py-3.5 text-sm font-semibold text-cream shadow-xs transition hover:bg-sage-dark active:scale-[0.99] disabled:opacity-60"
              >
                <Camera className="h-4 w-4" />
                <span>Kamerayı Aç</span>
              </button>

              <button
                type="button"
                onClick={triggerGallery}
                disabled={isCompressing}
                className="flex items-center justify-center gap-2 rounded-2xl border border-border-soft bg-cream px-4 py-3.5 text-sm font-semibold text-ink transition hover:border-sage/40 hover:bg-sage-soft/40 active:scale-[0.99] disabled:opacity-60"
              >
                <ImagePlus className="h-4 w-4 text-sage" />
                <span>Galeriden Seç</span>
              </button>
            </div>
          </div>

          {/* İpucu şeridi */}
          <div className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-cream px-3.5 py-2.5 text-[11px] font-medium text-ink-muted">
            <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber" />
            <span>Etiketi düzleştirin, net ve aydınlık çekin.</span>
          </div>
        </div>
      ) : (
        /* Fotoğraf seçildi — Önizleme ve Analiz Başlatma */
        <div className="overflow-hidden rounded-[28px] border border-border-soft bg-surface shadow-xs">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preparedImage.previewDataUrl}
              alt="Taranacak kıyafet etiketi önizlemesi"
              className="h-full w-full object-contain bg-linen"
            />
            <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1 text-[11px] font-medium text-cream backdrop-blur-xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
              <span>
                Hazır · {formatKb(preparedImage.byteSize)}
              </span>
            </div>
            <button
              type="button"
              onClick={onResetImage}
              className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-surface/90 px-3 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-xs transition hover:bg-surface"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Değiştir</span>
            </button>
          </div>

          <div className="space-y-3 p-4">
            <button
              type="button"
              onClick={hasCredits ? onAnalyze : onNeedCredits}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage px-5 py-4 text-sm font-semibold text-cream shadow-sm transition hover:bg-sage-dark active:scale-[0.99]"
            >
              <Sparkles className="h-4.5 w-4.5" />
              <span>
                {hasCredits ? "Tekstil Mühendisi Gözüyle Analiz Et" : "Tarama Hakkı Ekle"}
              </span>
            </button>
            <p className="text-center text-[11px] text-ink-subtle">
              Çok dilli etiketler (EN, IT, FR, DE, ES) otomatik olarak Türkçeye çevrilir.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
