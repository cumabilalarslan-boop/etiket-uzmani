export const APP_CONFIG = {
  /** Uygulama adı — marka değişikliği için yalnızca burayı güncelleyin */
  name: "Label Hunter",
  shortName: "Label Hunter",
  monogram: "LH",
  tagline: "Tekstil Mühendisi Gözüyle Kıyafet Etiketi Analizi",
  handle: "@labelhunter",
  version: "1.2.0",

  /** Uzman Tekstil Mühendisi marka imzası */
  expert: {
    fullName: "Zeynep Sim Arslan",
    firstName: "Zeynep",
    title: "Tekstil Mühendisi",
    analysisLabel: "Zeynep'in Analizi",
    signatureLine: "Zeynep Sim Arslan · Tekstil Mühendisi kriterleriyle",
    monogram: "ZS",
    avatarPath: "/images/zeynep-avatar.jpg",
  },

  /** Tasarım renk token'ları (globals.css ile senkron) */
  theme: {
    background: "#FAF7F2",
    surface: "#FFFFFF",
    textPrimary: "#171614",
    textSecondary: "#55524B",
    accent: "#1D5B4C",
    accentLight: "#E2F2EC",
    coral: "#D95338",
    denim: "#25446E",
    warning: "#D48A1E",
    danger: "#C84331",
    success: "#1E7A56",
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

  /** Yapay zekâ motoru yapılandırması (Free Tier uyumlu hızlı + yedek model) */
  ai: {
    defaultModel: "gemini-helium",
    fallbackModel: "gemini-3.5-flash-lite",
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
