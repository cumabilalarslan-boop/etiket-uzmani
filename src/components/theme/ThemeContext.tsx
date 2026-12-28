"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type StudioThemeId = "newyear" | "atelier" | "denim" | "minimal";

export interface StudioThemeOption {
  id: StudioThemeId;
  label: string;
  badge?: string;
  description: string;
  swatchPrimary: string;
  swatchAccent: string;
  chromeBg: string;
  activePillBg: string;
  heroGradient: string;
  storyRibbonGradient: string;
  storyTagline?: string;
  previewImage?: string;
}

export const STUDIO_THEMES: StudioThemeOption[] = [
  {
    id: "newyear",
    label: "Yılbaşı Özel",
    badge: "Sezon",
    description: "Bordo kadife, tartan ekose ve altın simli yılbaşı atölyesi",
    swatchPrimary: "#5C1B2A",
    swatchAccent: "#D4A359",
    chromeBg: "rgba(43, 18, 25, 0.94)",
    activePillBg: "#B63345",
    heroGradient: "from-[#5C1B2A] via-[#7A2034] to-[#1A4B3B]",
    storyRibbonGradient:
      "linear-gradient(90deg, #6E1D2F 0%, #D4A359 50%, #1D5B4C 100%)",
    storyTagline: "Yılbaşı Özel · Hediye & Alışveriş Analizi",
    previewImage: "/images/theme-newyear.jpg",
  },
  {
    id: "atelier",
    label: "Atölye Klasik",
    description: "Keten, zümrüt örgü, denim ve terzi makası dokusu",
    swatchPrimary: "#1D5B4C",
    swatchAccent: "#D95338",
    chromeBg: "rgba(22, 39, 34, 0.94)",
    activePillBg: "#D95338",
    heroGradient: "from-[#164237] via-[#1D5B4C] to-[#25446E]",
    storyRibbonGradient:
      "linear-gradient(90deg, #1D5B4C 0%, #D95338 55%, #E09F3E 100%)",
    previewImage: "/images/textile-bg.jpg",
  },
  {
    id: "denim",
    label: "Indigo Denim",
    description: "Ham selvedge kot, bakır perçin ve kehribar dikiş",
    swatchPrimary: "#25446E",
    swatchAccent: "#C97D16",
    chromeBg: "rgba(20, 34, 56, 0.95)",
    activePillBg: "#C97D16",
    heroGradient: "from-[#1A2F4F] via-[#25446E] to-[#8F5321]",
    storyRibbonGradient:
      "linear-gradient(90deg, #1A2F4F 0%, #25446E 50%, #C97D16 100%)",
    previewImage: "/images/theme-denim.jpg",
  },
  {
    id: "minimal",
    label: "Sade Galeri",
    description: "Fotoğrafsız, göz yormayan saf editoryal keten zemin",
    swatchPrimary: "#24221F",
    swatchAccent: "#1D5B4C",
    chromeBg: "rgba(26, 25, 23, 0.94)",
    activePillBg: "#1D5B4C",
    heroGradient: "from-[#1F1E1C] via-[#2F2D29] to-[#1D5B4C]",
    storyRibbonGradient:
      "linear-gradient(90deg, #171614 0%, #1D5B4C 60%, #C97D16 100%)",
  },
];

export const THEME_MAP: Record<StudioThemeId, StudioThemeOption> = STUDIO_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<StudioThemeId, StudioThemeOption>
);

const UI_THEME_STORAGE_KEY = "label_hunter_ui_theme_v1";

/** 15 Aralık - 15 Ocak arasında varsayılan tema otomatik olarak Yılbaşı Özel olur */
function getSeasonalDefaultTheme(): StudioThemeId {
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12
  const day = now.getDate();
  if ((month === 12 && day >= 15) || (month === 1 && day <= 15)) {
    return "newyear";
  }
  return "atelier";
}

interface ThemeContextValue {
  themeId: StudioThemeId;
  theme: StudioThemeOption;
  setThemeId: (next: StudioThemeId) => void;
  isThemePickerOpen: boolean;
  openThemePicker: () => void;
  closeThemePicker: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<StudioThemeId>(() =>
    getSeasonalDefaultTheme()
  );
  const [isThemePickerOpen, setIsThemePickerOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(UI_THEME_STORAGE_KEY) as StudioThemeId | null;
      if (saved && saved in THEME_MAP) {
        setThemeIdState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setThemeId = useCallback((next: StudioThemeId) => {
    setThemeIdState(next);
    try {
      window.localStorage.setItem(UI_THEME_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme: THEME_MAP[themeId],
        setThemeId,
        isThemePickerOpen,
        openThemePicker: () => setIsThemePickerOpen(true),
        closeThemePicker: () => setIsThemePickerOpen(false),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useStudioTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useStudioTheme must be used inside ThemeProvider");
  }
  return ctx;
}
