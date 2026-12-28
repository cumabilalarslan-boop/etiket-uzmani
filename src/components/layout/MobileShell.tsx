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
        <div className="min-h-dvh w-full md:py-5">
          <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-cream md:min-h-[calc(100dvh-2.5rem)] md:overflow-hidden md:rounded-[34px] md:border md:border-border-soft md:shadow-[0_24px_70px_-24px_rgba(26,26,26,0.16)]">
            <TopBar />
            <main className="flex-1 px-4 pb-8 pt-4">{children}</main>
            <BottomNav />
          </div>
        </div>
      </ProModalProvider>
    </AuthProvider>
  );
}
