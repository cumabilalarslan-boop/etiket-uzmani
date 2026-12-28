"use client";

import { useState } from "react";
import {
  Sparkles,
  Gift,
  Heart,
  ScanLine,
  ShieldCheck,
  Trash2,
  Info,
  Check,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { useQuota } from "@/hooks/useQuota";
import { useScanHistory } from "@/hooks/useScanHistory";
import { useProModal } from "@/components/monetization/ProModalContext";

export default function ProfilePage() {
  const { quota, addDemoCredits } = useQuota();
  const { scans, clearAll } = useScanHistory();
  const { openProModal } = useProModal();
  const [demoFlash, setDemoFlash] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const favoriteCount = scans.filter((s) => s.isFavorite).length;
  const maxReference = Math.max(APP_CONFIG.quota.initialFreeScans, quota.remainingCredits);
  const progressPct = quota.isPro
    ? 100
    : Math.min(100, Math.round((quota.remainingCredits / maxReference) * 100));

  const handleAddDemo = async () => {
    await addDemoCredits(APP_CONFIG.quota.demoBonusScans);
    setDemoFlash(true);
    setTimeout(() => setDemoFlash(false), 1400);
  };

  const handleClearHistory = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    await clearAll();
    setConfirmClear(false);
  };

  return (
    <div className="space-y-5">
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sage">
          Hesap & Haklar
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-ink">
          Profilim & Tarama Hakları
        </h1>
      </section>

      {/* Hak Durumu Kartı */}
      <section className="overflow-hidden rounded-3xl border border-border-soft bg-surface shadow-xs">
        <div className="bg-sage px-5 py-5 text-cream">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-cream/85">Ücretsiz Paket</span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
              {quota.isPro ? "PRO" : "MVP Demo"}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-serif text-4xl font-semibold">
              {quota.isPro ? "∞" : quota.remainingCredits}
            </span>
            <span className="text-sm text-cream/85">kalan etiket tarama hakkı</span>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-cream transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-2.5 p-4">
          <button
            type="button"
            onClick={() => openProModal("explore")}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-cream transition hover:bg-ink/90 active:scale-[0.99]"
          >
            <Sparkles className="h-4 w-4" />
            <span>{APP_CONFIG.name} Pro Paketini İncele</span>
          </button>

          <button
            type="button"
            onClick={handleAddDemo}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sage/30 bg-sage-soft/65 px-4 py-2.5 text-xs font-semibold text-sage transition hover:bg-sage-soft active:scale-[0.99]"
          >
            {demoFlash ? (
              <>
                <Check className="h-4 w-4" />
                <span>+{APP_CONFIG.quota.demoBonusScans} Demo Hakkı Eklendi</span>
              </>
            ) : (
              <>
                <Gift className="h-4 w-4" />
                <span>Demo İçin +{APP_CONFIG.quota.demoBonusScans} Hak Ekle</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* İstatistikler */}
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border-soft bg-surface p-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sage-soft text-sage">
            <ScanLine className="h-4 w-4" />
          </div>
          <p className="mt-3 font-serif text-2xl font-semibold text-ink">{scans.length}</p>
          <p className="text-xs text-ink-muted">Kayıtlı Analiz</p>
        </div>
        <div className="rounded-2xl border border-border-soft bg-surface p-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-terracotta-soft text-terracotta">
            <Heart className="h-4 w-4" />
          </div>
          <p className="mt-3 font-serif text-2xl font-semibold text-ink">{favoriteCount}</p>
          <p className="text-xs text-ink-muted">Favori Kıyafet</p>
        </div>
      </section>

      {/* Uygulama & Gizlilik Bilgisi */}
      <section className="space-y-3 rounded-2xl border border-border-soft bg-surface p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sage" />
          <div>
            <h2 className="text-sm font-semibold text-ink">Cihaz İçi Güvenli Saklama</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
              Tarama geçmişiniz ve favorileriniz yalnızca bu cihazdaki yerel depolamada (IndexedDB)
              tutulur. Okunamayan fotoğraflar tarama hakkınızdan düşülmez.
            </p>
          </div>
        </div>

        <div className="border-t border-border-soft pt-3 flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-ink-subtle" />
          <div className="flex-1">
            <h2 className="text-sm font-semibold text-ink">
              {APP_CONFIG.name} Hakkında
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
              {APP_CONFIG.tagline}. Sürüm {APP_CONFIG.version}.
            </p>
          </div>
        </div>

        {scans.length > 0 && (
          <div className="border-t border-border-soft pt-3">
            <button
              type="button"
              onClick={handleClearHistory}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                confirmClear
                  ? "border-terracotta bg-terracotta text-cream"
                  : "border-terracotta/30 bg-terracotta-soft/50 text-terracotta hover:bg-terracotta-soft"
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>
                {confirmClear
                  ? "Emin misiniz? Silmek için tekrar dokunun"
                  : "Tüm Tarama Geçmişini Temizle"}
              </span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
