export const APP_CONFIG = {
  /** Uygulama adı — marka değişikliği için yalnızca burayı güncelleyin */
  name: "EtiketUzmanı",
  shortName: "EtiketUzmanı",
  tagline: "Tekstil Mühendisi Gözüyle Kıyafet Etiketi Analizi",
  handle: "@etiketuzmani",
  version: "1.0.0-mvp",

  /** Tasarım renk token'ları (globals.css ile senkron) */
  theme: {
    background: "#FAFAF8",
    surface: "#FFFFFF",
    textPrimary: "#1A1A1A",
    textSecondary: "#5E5C57",
    accent: "#4A6B5D",
    accentLight: "#EBF1EE",
    warning: "#C88A2E",
    danger: "#C4533D",
    success: "#3F7D58",
  },

  /** Freemium kullanım hakları */
  quota: {
    initialFreeScans: 5,
    demoBonusScans: 5,
  },

  /** Görsel yükleme ve istemci tarafı sıkıştırma ayarları */
  image: {
    maxDimensionPx: 1200,
    jpegQuality: 0.8,
    maxUploadBytes: 5 * 1024 * 1024, // 5 MB
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
    thumbnailMaxPx: 320,
    thumbnailQuality: 0.72,
  },

  /** Yapay zekâ motoru yapılandırması */
  ai: {
    defaultModel: "gemini-helium",
  },

  /**
   * API taban adresi.
   * Web/PWA için boş bırakılır (relative `/api/...`).
   * İleride Capacitor ile iOS/Android'e paketlenirken NEXT_PUBLIC_API_BASE_URL verilir.
   */
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "",

  /** Sunucu tarafı rate limit (IP başına pencere) */
  rateLimit: {
    maxRequestsPerWindow: 20,
    windowMs: 10 * 60 * 1000, // 10 dakika
  },
} as const;

export type AcceptedImageMime = (typeof APP_CONFIG.image.acceptedMimeTypes)[number];
