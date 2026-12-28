"use client";

import { ExternalLink, LogIn, ShieldCheck } from "lucide-react";
import { useAuth } from "./AuthContext";

interface GoogleSignInCardProps {
  title: string;
  description: string;
}

export function GoogleSignInCard({ title, description }: GoogleSignInCardProps) {
  const { signInWithGoogle, authError, needsExternalBrowser, standaloneUrl } =
    useAuth();

  return (
    <div className="flex flex-col items-center rounded-[28px] border border-border-soft bg-surface px-6 py-9 text-center shadow-xs">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-soft text-sage">
        <ShieldCheck className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-serif text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
        {description}
      </p>

      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        className="mt-5 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-sage px-5 py-3.5 text-sm font-semibold text-cream shadow-xs transition hover:bg-sage-dark active:scale-[0.99]"
      >
        <LogIn className="h-4 w-4" />
        <span>Google ile Giriş Yap</span>
      </button>

      {authError && (
        <p
          role="alert"
          className="mt-3 max-w-xs rounded-xl bg-amber-soft px-3 py-2 text-[11px] font-medium text-amber"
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
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Open in Browser to Sign In</span>
        </a>
      )}
    </div>
  );
}
