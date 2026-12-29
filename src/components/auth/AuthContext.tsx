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
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  isAuthLoading: boolean;
  isSigningIn: boolean;
  isNativeApp: boolean;
  authError: string | null;
  needsExternalBrowser: boolean;
  standaloneUrl: string;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signInWithEmail: (email: string, password: string) => Promise<User | null>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<User | null>;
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

function detectNativeWebView(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
  };
  if (w.Capacitor?.isNativePlatform?.()) return true;
  const ua = navigator.userAgent || "";
  // Android WebView (; wv) veya iOS WKWebView (Safari kelimesi olmayan Mobile/)
  if (/;\s*wv\)/i.test(ua)) return true;
  return false;
}

function getFirebaseErrorCode(err: unknown): string {
  return typeof err === "object" && err !== null && "code" in err
    ? String((err as { code?: unknown }).code ?? "")
    : "";
}

function mapEmailAuthError(code: string): string {
  switch (code) {
    case "auth/invalid-email":
      return "Lütfen geçerli bir e-posta adresi girin.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "E-posta veya şifre hatalı. Hesabın yoksa 'Yeni Hesap Oluştur' sekmesinden saniyeler içinde kayıt olabilirsin.";
    case "auth/email-already-in-use":
      return "Bu e-posta adresiyle zaten bir hesap var. 'Giriş Yap' sekmesinden giriş yapabilirsin.";
    case "auth/weak-password":
      return "Şifre en az 6 karakter olmalıdır.";
    case "auth/too-many-requests":
      return "Çok fazla deneme yapıldı. Lütfen birkaç dakika bekleyip tekrar deneyin.";
    case "auth/network-request-failed":
      return "İnternet bağlantınızı kontrol edip tekrar deneyin.";
    default:
      return "Giriş işlemi tamamlanamadı. Lütfen bilgilerinizi kontrol edip tekrar deneyin.";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isNativeApp, setIsNativeApp] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsExternalBrowser, setNeedsExternalBrowser] = useState(false);
  const [standaloneUrl, setStandaloneUrl] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const currentUrl = new URL(window.location.href);
    if (currentUrl.hostname === "127.0.0.1") {
      currentUrl.hostname = "localhost";
      window.location.replace(currentUrl.toString());
      return;
    }

    setStandaloneUrl(currentUrl.toString());
    setIsNativeApp(detectNativeWebView());
    if (window.self !== window.top) {
      setNeedsExternalBrowser(true);
    }

    // Redirect tabanlı Google girişinden dönüldüyse oturumu temizce yakala
    void getRedirectResult(auth)
      .then((res) => {
        if (res?.user) {
          setUser(res.user);
          setAuthError(null);
        }
      })
      .catch((err: unknown) => {
        const code = getFirebaseErrorCode(err);
        if (code && code !== "auth/no-current-user") {
          setAuthError(
            "Google girişi tamamlanamadı. Uygulama içinden E-posta ve Şifre ile anında giriş yapabilirsin."
          );
        }
      });

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setIsAuthLoading(false);
      if (nextUser) {
        setAuthError(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    if (isSigningIn) return null;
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

    const nativeWebView = detectNativeWebView();
    setIsSigningIn(true);

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });

      // Android/iOS APK (WebView) içinde signInWithPopup pencere dönüşü olmadığı için
      // uygulamayı kilitleyebilir. Bu yüzden yerel uygulamada redirect akışı kullanılır.
      if (nativeWebView) {
        await signInWithRedirect(auth, provider);
        return null;
      }

      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      setNeedsExternalBrowser(false);
      return result.user;
    } catch (err: unknown) {
      const code = getFirebaseErrorCode(err);

      if (POPUP_FALLBACK_CODES.has(code)) {
        setNeedsExternalBrowser(true);
        setAuthError(
          code === "auth/unauthorized-domain"
            ? "Alan adı yetkilendirmesi henüz yayılıyor olabilir; birazdan sayfayı yenileyip tekrar deneyin."
            : "Giriş penceresi engellendi veya kapatıldı. E-posta & Şifre ile anında giriş yapabilir veya tarayıcıda açabilirsin."
        );
      } else {
        setAuthError(
          "Google ile giriş yapılamadı. E-posta ve şifre ile saniyeler içinde giriş yapabilirsin."
        );
      }
      return null;
    } finally {
      setIsSigningIn(false);
    }
  }, [isSigningIn]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<User | null> => {
      if (isSigningIn) return null;
      setAuthError(null);
      setIsSigningIn(true);
      try {
        const result = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        setUser(result.user);
        setNeedsExternalBrowser(false);
        return result.user;
      } catch (err: unknown) {
        setAuthError(mapEmailAuthError(getFirebaseErrorCode(err)));
        return null;
      } finally {
        setIsSigningIn(false);
      }
    },
    [isSigningIn]
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      displayName?: string
    ): Promise<User | null> => {
      if (isSigningIn) return null;
      setAuthError(null);
      setIsSigningIn(true);
      try {
        const result = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        const cleanName = displayName?.trim();
        if (cleanName) {
          try {
            await updateProfile(result.user, { displayName: cleanName });
          } catch {
            // İsim güncellemesi başarısız olsa bile hesap oluşturuldu
          }
        }
        setUser(result.user);
        setNeedsExternalBrowser(false);
        return result.user;
      } catch (err: unknown) {
        setAuthError(mapEmailAuthError(getFirebaseErrorCode(err)));
        return null;
      } finally {
        setIsSigningIn(false);
      }
    },
    [isSigningIn]
  );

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
        isSigningIn,
        isNativeApp,
        authError,
        needsExternalBrowser,
        standaloneUrl,
        clearAuthError,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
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
