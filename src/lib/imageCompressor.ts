import { APP_CONFIG } from "@/config/app.config";

export interface CompressedImagePayload {
  /** Data URL öneki olmadan saf base64 string (API gönderimi için) */
  base64: string;
  /** `data:image/jpeg;base64,...` formatında önizleme (tarama ekranı için) */
  previewDataUrl: string;
  /** Geçmişte IndexedDB'de hafif saklama için küçük thumbnail data URL */
  thumbnailDataUrl: string;
  mimeType: "image/jpeg";
  width: number;
  height: number;
  byteSize: number;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Görsel okunamadı. Lütfen geçerli bir fotoğraf seçin."));
    };
    img.src = objectUrl;
  });
}

function renderResizedJpeg(
  img: HTMLImageElement,
  maxDimension: number,
  quality: number
): { dataUrl: string; width: number; height: number } {
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;

  const scale = Math.min(1, maxDimension / Math.max(naturalW, naturalH));
  const targetW = Math.max(1, Math.round(naturalW * scale));
  const targetH = Math.max(1, Math.round(naturalH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Tarayıcı görsel işleme motoru başlatılamadı.");
  }

  // Şeffaf PNG yüklenirse etiket okunabilirliği için beyaz zemin uygula
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return { dataUrl, width: targetW, height: targetH };
}

function estimateBase64Bytes(base64: string): number {
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

/**
 * Etiket fotoğrafını API'ye göndermeden önce istemci tarafında yeniden boyutlandırır
 * ve JPEG 0.8 kalitede sıkıştırır (max 1200px). Ayrıca geçmiş için küçük önizleme üretir.
 */
export async function compressLabelImage(file: File): Promise<CompressedImagePayload> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Lütfen yalnızca fotoğraf dosyası (JPEG, PNG, WebP) seçin.");
  }

  // Aşırı büyük ham dosyaları (örn. 25MB RAW) bellek koruması için reddet
  if (file.size > 25 * 1024 * 1024) {
    throw new Error("Seçilen dosya çok büyük. Lütfen 25 MB altında bir fotoğraf seçin.");
  }

  const img = await loadImageFromFile(file);

  const main = renderResizedJpeg(
    img,
    APP_CONFIG.image.maxDimensionPx,
    APP_CONFIG.image.jpegQuality
  );

  const thumb = renderResizedJpeg(
    img,
    APP_CONFIG.image.thumbnailMaxPx,
    APP_CONFIG.image.thumbnailQuality
  );

  const base64 = main.dataUrl.split(",")[1] ?? "";
  const byteSize = estimateBase64Bytes(base64);

  if (byteSize > APP_CONFIG.image.maxUploadBytes) {
    throw new Error(
      "Sıkıştırılmış görsel 5 MB sınırını aştı. Lütfen daha düşük çözünürlüklü bir fotoğraf deneyin."
    );
  }

  return {
    base64,
    previewDataUrl: main.dataUrl,
    thumbnailDataUrl: thumb.dataUrl,
    mimeType: "image/jpeg",
    width: main.width,
    height: main.height,
    byteSize,
  };
}
