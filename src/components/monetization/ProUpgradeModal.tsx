"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Gift, Sparkles, X, ShieldCheck, Layers, Infinity as InfinityIcon } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { useQuota } from "@/hooks/useQuota";

interface ProUpgradeModalProps {
  isOpen: boolean;
  reason: "quota_exhausted" | "explore";
  onClose: () => void;
}

const PRO_BENEFITS = [
  {
    icon: InfinityIcon,
    title: "Sınırsız Etiket Analizi",
    desc: "Alışverişte her parçayı düşünmeden, limit takılmadan tarayın.",
  },
  {
    icon: Layers,
    title: "Derin Karşılaştırma & Gardırop",
    desc: "Taranan ürünleri kategorilere göre yan yana kıyaslayın.",
  },
  {
    icon: ShieldCheck,
    title: "Öncelikli Mühendis Motoru",
    desc: "Çok dilli karmaşık etiketlerde en yüksek hız ve öncelik.",
  },
];

export function ProUpgradeModal({ isOpen, reason, onClose }: ProUpgradeModalProps) {
  const { quota, addDemoCredits, joinWaitlist } = useQuota();
  const [justAddedDemo, setJustAddedDemo] = useState(false);

  const handleAddDemoCredits = async () => {
    await addDemoCredits(APP_CONFIG.quota.demoBonusScans);
    setJustAddedDemo(true);
    setTimeout(() => {
      setJustAddedDemo(false);
      onClose();
    }, 850);
  };

  const handleJoinWaitlist = async () => {
    await joinWaitlist();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pro-modal-title"
        >
          {/* Arka plan karartma */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
          />

          {/* Alt sayfa / kart */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-t-[28px] bg-cream shadow-2xl sm:rounded-[28px] border border-border-soft"
          >
            {/* Üst dekoratif şerit */}
            <div className="relative bg-sage px-6 pb-6 pt-6 text-cream">
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-cream transition hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium tracking-wide">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{APP_CONFIG.name} Pro</span>
              </div>

              <h2
                id="pro-modal-title"
                className="font-serif text-2xl font-semibold leading-snug tracking-tight"
              >
                {reason === "quota_exhausted"
                  ? "Ücretsiz tarama hakkınız doldu"
                  : "Alışverişte her etiketi özgürce analiz edin"}
              </h2>
              <p className="mt-1.5 text-sm text-cream/85 leading-relaxed">
                {reason === "quota_exhausted"
                  ? "Endişelenmeyin — Pro paket yakında açılıyor. Şimdilik aşağıdan ücretsiz demo hakkı tanımlayıp denemeye devam edebilirsiniz."
                  : "Kumaş kalitesini anında görün, yanlış yıkama ve kalitesiz sentetik sürprizlerinden kurtulun."}
              </p>
            </div>

            {/* İçerik */}
            <div className="space-y-5 px-6 py-5 pb-safe">
              <ul className="space-y-3">
                {PRO_BENEFITS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-sage">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ink">{item.title}</p>
                        <p className="text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Aksiyon butonları */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleJoinWaitlist}
                  disabled={quota.waitlistJoined}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage px-4 py-3.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-sage-dark active:scale-[0.99] disabled:opacity-80"
                >
                  {quota.waitlistJoined ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Bekleme Listesindesiniz (Çok Yakında)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Çok Yakında — Bekleme Listesine Katıl</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleAddDemoCredits}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sage/30 bg-sage-soft/70 px-4 py-3 text-sm font-semibold text-sage transition hover:bg-sage-soft active:scale-[0.99]"
                >
                  {justAddedDemo ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>+{APP_CONFIG.quota.demoBonusScans} Hak Eklendi!</span>
                    </>
                  ) : (
                    <>
                      <Gift className="h-4 w-4" />
                      <span>Demo İçin +{APP_CONFIG.quota.demoBonusScans} Hak Ekle</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-center text-[11px] text-ink-subtle">
                Okunamayan veya etiket içermeyen fotoğraflarda hakkınız kesinlikle düşülmez.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
