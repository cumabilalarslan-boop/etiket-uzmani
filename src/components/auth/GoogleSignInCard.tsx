"use client";

import { useState, type FormEvent } from "react";
import {
  ExternalLink,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
} from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import { useAuth } from "./AuthContext";

interface GoogleSignInCardProps {
  title: string;
  description: string;
}

type AuthFormMode = "login" | "register";

export function GoogleSignInCard({ title, description }: GoogleSignInCardProps) {
  const {
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    clearAuthError,
    isSigningIn,
    isNativeApp,
    authError,
    needsExternalBrowser,
    standaloneUrl,
  } = useAuth();

  const [mode, setMode] = useState<AuthFormMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6 || isSigningIn) return;
    triggerHaptic(15);
    if (mode === "register") {
      await signUpWithEmail(email, password, name);
    } else {
      await signInWithEmail(email, password);
    }
  };

  return (
    <div className="glass-card flex flex-col items-center rounded-[28px] border border-white/80 px-5 py-7 text-center shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-soft text-coral">
        <ShieldCheck className="h-6 w-6" strokeWidth={1.85} />
      </div>
      <h2 className="mt-3.5 font-serif text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
        {description}
      </p>

      {/* Giriş Yap / Yeni Hesap Oluştur Sekmesi */}
      <div className="mt-4 grid w-full max-w-xs grid-cols-2 gap-1 rounded-xl bg-linen p-1">
        <button
          type="button"
          onClick={() => {
            clearAuthError();
            setMode("login");
          }}
          className={`rounded-lg py-1.5 text-xs font-bold transition ${
            mode === "login"
              ? "bg-white text-ink shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Giriş Yap
        </button>
        <button
          type="button"
          onClick={() => {
            clearAuthError();
            setMode("register");
          }}
          className={`rounded-lg py-1.5 text-xs font-bold transition ${
            mode === "register"
              ? "bg-white text-ink shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Yeni Hesap Oluştur
        </button>
      </div>

      {/* E-posta & Şifre Formu (Mobil uygulamada anında ve doğrulama kodu olmadan çalışır) */}
      <form
        onSubmit={(e) => void handleEmailSubmit(e)}
        className="mt-3.5 w-full max-w-xs space-y-2.5 text-left"
      >
        {mode === "register" && (
          <div className="relative">
            <UserIcon
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              strokeWidth={1.85}
            />
            <input
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Adın (opsiyonel)"
              maxLength={50}
              className="w-full rounded-xl border border-border-soft bg-white py-2.5 pl-10 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
            />
          </div>
        )}

        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            strokeWidth={1.85}
          />
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-posta adresin (ör. ad@gmail.com)"
            className="w-full rounded-xl border border-border-soft bg-white py-2.5 pl-10 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
          />
        </div>

        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            strokeWidth={1.85}
          />
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifre (en az 6 karakter)"
            className="w-full rounded-xl border border-border-soft bg-white py-2.5 pl-10 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSigningIn || !email.trim() || password.length < 6}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-coral px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-coral-dark active:scale-[0.99] disabled:opacity-55"
        >
          {isSigningIn ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Bağlanıyor...</span>
            </>
          ) : mode === "register" ? (
            <>
              <UserPlus className="h-4 w-4" strokeWidth={1.9} />
              <span>E-posta ile Hesap Oluştur</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" strokeWidth={1.9} />
              <span>E-posta ile Giriş Yap</span>
            </>
          )}
        </button>
      </form>

      {/* Ayırıcı */}
      <div className="my-3.5 flex w-full max-w-xs items-center gap-2.5">
        <span className="h-px flex-1 bg-border-soft" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
          veya
        </span>
        <span className="h-px flex-1 bg-border-soft" />
      </div>

      {/* Google ile Giriş Butonu */}
      <button
        type="button"
        disabled={isSigningIn}
        onClick={() => {
          triggerHaptic(15);
          void signInWithGoogle();
        }}
        className="inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl border border-border-soft bg-white px-5 py-3 text-xs font-bold text-ink shadow-xs transition hover:border-sage/50 active:scale-[0.99] disabled:opacity-55"
      >
        <LogIn className="h-4 w-4 text-sage" strokeWidth={1.9} />
        <span>Google ile Devam Et</span>
      </button>

      {isNativeApp && (
        <p className="mt-2 max-w-xs text-[10.5px] leading-relaxed text-ink-muted">
          İpucu: Mobil uygulamada en hızlı ve doğrulama kodu gerektirmeyen yöntem{" "}
          <strong className="font-semibold text-ink">E-posta &amp; Şifre</strong> ile
          giriştir.
        </p>
      )}

      {authError && (
        <p
          role="alert"
          className="mt-3 max-w-xs rounded-xl border border-amber/30 bg-amber-soft px-3 py-2 text-[11px] font-medium text-amber"
        >
          {authError}
        </p>
      )}

      {needsExternalBrowser && standaloneUrl && (
        <a
          href={standaloneUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sage underline underline-offset-4"
        >
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.85} />
          <span>Tarayıcıda Aç</span>
        </a>
      )}
    </div>
  );
}
