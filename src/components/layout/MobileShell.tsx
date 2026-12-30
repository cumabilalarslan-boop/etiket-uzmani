"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/components/auth/AuthContext";
import { ProModalProvider } from "@/components/monetization/ProModalContext";
import { ThemeProvider, useStudioTheme } from "@/components/theme/ThemeContext";
import { ThemePickerModal } from "@/components/theme/ThemePickerModal";
import { TopBar } from "./TopBar";
import { BottomNav } from "./BottomNav";
import { SplashScreen } from "./SplashScreen";
import { NavigationHistoryProvider } from "./NavigationHistoryContext";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";

function ThemedShellInner({ children }: { children: ReactNode }) {
  const { themeId } = useStudioTheme();

  return (
    <div
      className={`theme-desktop-${themeId} flex h-dvh w-full items-center justify-center transition-[background] duration-500 md:p-5`}
    >
      <div
        className={`theme-canvas-${themeId} relative flex h-dvh w-full max-w-md flex-col overflow-hidden transition-[background] duration-500 md:h-[min(860px,calc(100dvh-2.5rem))] md:rounded-[34px] md:border md:border-white/25 md:shadow-[0_28px_80px_-18px_rgba(0,0,0,0.5)]`}
      >
        <SplashScreen />
        <OnboardingModal />
        <TopBar />
        <main className="flex-1 overflow-y-auto px-4 pb-6 pt-4 no-scrollbar">
          {children}
        </main>
        <BottomNav />
      </div>
      <ThemePickerModal />
    </div>
  );
}

export function MobileShell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ProModalProvider>
          <NavigationHistoryProvider>
            <ThemedShellInner>{children}</ThemedShellInner>
          </NavigationHistoryProvider>
        </ProModalProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
