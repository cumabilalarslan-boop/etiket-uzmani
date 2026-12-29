"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  Camera,
  ImagePlus,
  Lightbulb,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { CompressedImagePayload } from "@/lib/imageCompressor";
import { triggerHaptic } from "@/lib/haptics";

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
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCameraNotice(null);
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) {
      onFileSelected(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    setCameraNotice(null);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const triggerCamera = async () => {
    triggerHaptic(15);
    setCameraNotice(null);
    if (!hasCredits) {
      onNeedCredits();
      return;
    }

    // Kamera izni açıkça reddedildiyse çökmeden kullanıcıyı nazikçe yönlendir
    try {
      if (
        typeof navigator !== "undefined" &&
        "permissions" in navigator &&
        typeof navigator.permissions.query === "function"
      ) {
        const status = await navigator.permissions.query({
          name: "camera" as PermissionName,
        });
        if (status.state === "denied") {
          setCameraNotice(
            "Kamera izni kapalı görünüyor. Tarayıcı ayarlarından kameraya izin verebilir veya hemen Galeriden Seç ile devam edebilirsiniz."
          );
          return;
        }
      }
    } catch {
      // iOS Safari permissions.query('camera') desteklemez -> doğrudan capture input'u aç
    }

    cameraInputRef.current?.click();
  };

  const triggerGallery = () => {
    triggerHaptic(15);
    setCameraNotice(null);
    if (!hasCredits) {
      onNeedCredits();
      return;
    }
    galleryInputRef.current?.click();
  };

  return (
    <section className="space-y-3" aria-label="Etiket fotoğrafı yükleme">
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

      {cameraNotice && (
        <div
          role="alert"
          className="glass-card flex items-start gap-2.5 rounded-2xl border border-amber/40 bg-amber-soft/95 p-3.5 text-xs font-medium text-amber"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.85} />
          <div className="space-y-2">
            <p className="leading-relaxed text-ink">{cameraNotice}</p>
            <button
              type="button"
              onClick={triggerGallery}
              className="inline-flex items-center gap-1.5 rounded-xl bg-denim px-3 py-1.5 text-[11px] font-bold text-white"
            >
              <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>Galeriden Fotoğraf Seç</span>
            </button>
          </div>
        </div>
      )}

      {!preparedImage ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`glass-card relative overflow-hidden rounded-[28px] border p-5 shadow-[0_10px_30px_-14px_rgba(22,39,34,0.3)] transition ${
            isDragging ? "border-coral bg-coral-soft/60" : "border-white/80"
          }`}
        >
          <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed border-coral/35" />

          <div className="relative flex flex-col items-center py-3 text-center">
            <button
              type="button"
              onClick={() => void triggerCamera()}
              disabled={isCompressing}
              className="group relative flex h-20 w-20 items-center justify-center rounded-[24px] bg-gradient-to-br from-[#D95338] to-[#E09F3E] text-white shadow-[0_12px_26px_-8px_rgba(217,83,56,0.65)] transition hover:brightness-105 active:scale-95 disabled:opacity-60"
              aria-label="Kamerayla etiketi çek"
            >
              <Camera className="h-9 w-9 transition group-hover:scale-105" strokeWidth={1.75} />
            </button>

            <h2 className="mt-4 font-serif text-xl font-semibold tracking-tight text-ink">
              {isCompressing ? "Fotoğraf optimize ediliyor..." : "Etiketi Çek veya Yükle"}
            </h2>
            <p className="mt-1 max-w-[265px] text-xs leading-relaxed text-ink-muted">
              Kumaş içeriği ve yıkama sembolleri tek karede görünecek şekilde çekin.
            </p>

            <div className="mt-5 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void triggerCamera()}
                disabled={isCompressing}
                className="flex items-center justify-center gap-2 rounded-2xl bg-coral px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-coral-dark active:scale-[0.99] disabled:opacity-60"
              >
                <Camera className="h-4 w-4" strokeWidth={1.9} />
                <span>Kamerayı Aç</span>
              </button>

              <button
                type="button"
                onClick={triggerGallery}
                disabled={isCompressing}
                className="flex items-center justify-center gap-2 rounded-2xl border border-denim/25 bg-denim-soft/85 px-4 py-3.5 text-sm font-bold text-denim transition hover:bg-denim-soft active:scale-[0.99] disabled:opacity-60"
              >
                <ImagePlus className="h-4 w-4" strokeWidth={1.9} />
                <span>Galeriden Seç</span>
              </button>
            </div>
          </div>

          <div className="relative mt-2 flex items-center justify-center gap-2 rounded-2xl bg-amber-soft/90 px-3.5 py-2.5 text-[11px] font-semibold text-amber">
            <Lightbulb className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>Etiketi düzleştirin, net ve aydınlık çekin.</span>
          </div>
        </div>
      ) : (
        <div className="glass-card overflow-hidden rounded-[28px] border border-white/80 shadow-md">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preparedImage.previewDataUrl}
              alt="Taranacak kıyafet etiketi önizlemesi"
              className="h-full w-full object-contain bg-linen"
            />
            <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1 text-[11px] font-medium text-cream backdrop-blur-xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" strokeWidth={1.9} />
              <span>Hazır · {formatKb(preparedImage.byteSize)}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(12);
                onResetImage();
              }}
              className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-ink shadow-xs transition hover:bg-white"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.9} />
              <span>Değiştir</span>
            </button>
          </div>

          <div className="space-y-3 p-4">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                if (hasCredits) onAnalyze();
                else onNeedCredits();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1D5B4C] to-[#25446E] px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:brightness-110 active:scale-[0.99]"
            >
              <Sparkles className="h-4.5 w-4.5 text-[#F5C16C]" strokeWidth={1.9} />
              <span>
                {hasCredits ? "Etiketi Analiz Et" : "Tarama Hakkı Ekle"}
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
