"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  isAuthLoading: boolean;
  authError: string | null;
  needsExternalBrowser: boolean;
  standaloneUrl: string;
  sessionGeminiKey: string;
  setSessionGeminiKey: (key: string) => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const POPUP_FALLBACK_CODES = new Set([
  "auth/popup-blocked",
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
  "auth/unauthorized-domain",
]);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsExternalBrowser, setNeedsExternalBrowser] = useState(false);
  const [standaloneUrl, setStandaloneUrl] = useState("");
  const [sessionGeminiKey, setSessionGeminiKey] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const currentUrl = new URL(window.location.href);
    if (currentUrl.hostname === "127.0.0.1") {
      currentUrl.hostname = "localhost";
      window.location.replace(currentUrl.toString());
      return;
    }

    setStandaloneUrl(currentUrl.toString());
    if (window.self !== window.top) {
      setNeedsExternalBrowser(true);
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setIsAuthLoading(false);
      if (nextUser) {
        setAuthError(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.hostname === "127.0.0.1") {
        url.hostname = "localhost";
        window.location.replace(url.toString());
        return null;
      }
      setStandaloneUrl(url.toString());
    }

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      setNeedsExternalBrowser(false);
      return result.user;
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code ?? "")
          : "";

      if (POPUP_FALLBACK_CODES.has(code)) {
        setNeedsExternalBrowser(true);
        setAuthError(
          code === "auth/unauthorized-domain"
            ? "Alan adı yetkilendirmesi henüz yayılıyor olabilir; 1 dakika sonra sayfayı yenileyip tekrar deneyin veya tarayıcıda açın."
            : "Giriş penceresi engellendi veya kapatıldı. Yeni sekmede açarak Google ile giriş yapabilirsiniz."
        );
      } else {
        setAuthError("Google ile giriş yapılamadı. Lütfen tekrar deneyin.");
      }
      return null;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setUser(null);
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthLoading,
        authError,
        needsExternalBrowser,
        standaloneUrl,
        sessionGeminiKey,
        setSessionGeminiKey,
        signInWithGoogle,
        signOutUser,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
