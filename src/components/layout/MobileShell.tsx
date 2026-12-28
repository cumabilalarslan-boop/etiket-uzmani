"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/components/auth/AuthContext";
import { ProModalProvider } from "@/components/monetization/ProModalContext";
import { TopBar } from "./TopBar";
import { BottomNav } from "./BottomNav";

export function MobileShell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ProModalProvider>
        <div className="textile-desktop-backdrop flex h-dvh w-full items-center justify-center md:p-5">
          <div className="textile-app-canvas relative flex h-dvh w-full max-w-md flex-col overflow-hidden md:h-[min(860px,calc(100dvh-2.5rem))] md:rounded-[34px] md:border md:border-white/25 md:shadow-[0_28px_80px_-18px_rgba(0,0,0,0.5)]">
            <TopBar />
            <main className="flex-1 overflow-y-auto px-4 pb-6 pt-4 no-scrollbar">
              {children}
            </main>
            <BottomNav />
          </div>
        </div>
      </ProModalProvider>
    </AuthProvider>
  );
}
