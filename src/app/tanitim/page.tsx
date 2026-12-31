"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Baby,
  BookOpen,
  Camera,
  Check,
  Droplets,
  HelpCircle,
  Play,
  Scale,
  Share2,
  WashingMachine,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { SAMPLE_LABEL_DEMOS } from "@/data/sampleLabels";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import { openOnboardingTour } from "@/components/onboarding/OnboardingModal";
import { useStudioTheme } from "@/components/theme/ThemeContext";
import { triggerHaptic } from "@/lib/haptics";

const QUICK_TOOLS = [
  {
    href: "/",
    icon: Camera,
    tone: "bg-coral-soft text-coral-dark",
    title: "Etiket Tara",
    tag: "3 sn kalite puanı",
  },
  {
    href: "/care?tab=stain",
    icon: Droplets,
    tone: "bg-amber-soft text-amber",
    title: "Leke Acil",
    tag: "Fotoğraftan çözüm",
  },
  {
    href: "/care?tab=laundry",
    icon: WashingMachine,
    tone: "bg-sage-soft text-sage-dark",
    title: "Çamaşır",
    tag: "Birlikte yıkanır mı?",
  },
  {
    href: "/care?tab=baby",
    icon: Baby,
    tone: "bg-denim-soft text-denim",
    title: "Bebek Güvenliği",
    tag: "Cilt & kimyasalsız yıkama",
  },
];

const DEMO_VIDEOS = [
  {
    id: "xray",
    title: "X-Ray Tarayıcı",
    src: "/videos/demo-xray.mp4",
    poster: "/videos/demo-xray-poster.jpg",
    badge: "15 sn",
  },
  {
    id: "store",
    title: "Mağaza Testi",
    src: "/videos/demo-store.mp4",
    poster: "/videos/demo-store-poster.jpg",
    badge: "15 sn",
  },
];

export default function ShowcaseLandingPage() {
  const { theme } = useStudioTheme();
  const [selectedSampleId, setSelectedSampleId] = useState<string>(
    SAMPLE_LABEL_DEMOS[0]?.id ?? ""
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const activeSample =
    SAMPLE_LABEL_DEMOS.find((s) => s.id === selectedSampleId) ??
    SAMPLE_LABEL_DEMOS[0];

  const handleShare = async () => {
    triggerHaptic(12);
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/tanitim`
        : "https://label-hunter-nine.vercel.app/tanitim";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Label Hunter",
          text: "Etiketi tara, kumaşın gerçeğini gör.",
          url: shareUrl,
        });
        return;
      } catch {
        // ignore
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {/* 1. Minimal Görsel Hero */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-[26px] bg-gradient-to-br ${theme.heroGradient} p-5 text-cream shadow-md`}
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#D95338]/30 blur-3xl" />

        <div className="relative space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/12 py-1 pl-1 pr-3 backdrop-blur-sm">
              <EngineerAvatar size="xs" showVerified />
              <span className="text-[10.5px] font-semibold text-white">
                {APP_CONFIG.expert.fullName}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  openOnboardingTour();
                }}
                aria-label="Kullanım turu"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Paylaş"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                {copiedLink ? (
                  <Check className="h-4 w-4 text-[#6EE7B7]" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <h1 className="font-serif text-[26px] font-semibold leading-[1.12] tracking-tight text-white">
            Etiketi tara, kumaşı tanı.
          </h1>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              onClick={() => triggerHaptic(14)}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-coral py-3 text-xs font-bold text-white shadow-sm transition hover:bg-coral-dark active:scale-[0.98]"
            >
              <Camera className="h-4 w-4" />
              <span>Hemen Tara</span>
            </Link>
            <Link
              href="/care"
              onClick={() => triggerHaptic(14)}
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/25 bg-white/12 py-3 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-[0.98]"
            >
              <Droplets className="h-4 w-4" />
              <span>Acil Bakım</span>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* 2. 2x2 Hızlı Araçlar (Sıfır Paragraf, Saf İkon + Kısa Etiket) */}
      <section className="grid grid-cols-2 gap-2.5">
        {QUICK_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.title}
              href={tool.href}
              onClick={() => triggerHaptic(10)}
              className="glass-card flex items-center gap-3 rounded-[22px] border border-white/80 p-3.5 shadow-2xs transition hover:border-sage/40 active:scale-[0.98]"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${tool.tone}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <span className="block truncate text-xs font-bold text-ink">
                  {tool.title}
                </span>
                <span className="block truncate text-[10.5px] text-ink-muted">
                  {tool.tag}
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      {/* 3. Görsel Mini Sonuç Önizlemeleri (Yatay Kaydırılabilir) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-serif text-base font-semibold text-ink">
            Neler Gösterir?
          </h2>
          <span className="text-[10.5px] font-semibold text-ink-subtle">
            Kaydır →
          </span>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {/* Kart A: Etiket Puanı */}
          <Link
            href="/"
            className="glass-card w-[240px] shrink-0 rounded-[22px] border border-white/80 p-3.5 space-y-2.5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-ink">Kaban</span>
              <span className="rounded-full bg-emerald-soft px-2 py-0.5 text-[10px] font-extrabold text-emerald-brand">
                8.8 · Alınabilir
              </span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-linen">
              <div className="h-full w-[80%] bg-sage" />
              <div className="h-full w-[20%] bg-amber" />
            </div>
            <div className="flex items-center justify-between text-[10.5px] font-semibold text-ink-muted">
              <span>%80 Yün · %20 Kaşmir</span>
              <span className="text-sage">30°C</span>
            </div>
          </Link>

          {/* Kart B: Leke Acil */}
          <Link
            href="/care"
            className="glass-card w-[240px] shrink-0 rounded-[22px] border border-white/80 p-3.5 space-y-2 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-ink">İpek · Kan</span>
              <span className="rounded-full bg-coral-soft px-2 py-0.5 text-[10px] font-extrabold text-coral-dark">
                Leke Acil
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="rounded-lg bg-terracotta-soft p-2 font-semibold text-terracotta">
                ✕ Sıcak su yok
              </div>
              <div className="rounded-lg bg-sage-soft p-2 font-semibold text-sage-dark">
                ✓ Soğuk tampon
              </div>
            </div>
          </Link>

          {/* Kart C: Çamaşır */}
          <Link
            href="/care?tab=laundry"
            className="glass-card w-[240px] shrink-0 rounded-[22px] border border-white/80 p-3.5 space-y-2 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-ink">Sepet (4)</span>
              <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-extrabold text-terracotta">
                Ayır!
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="rounded-lg bg-cream p-2 font-semibold text-ink">
                1. Beyaz · 40°C
              </div>
              <div className="rounded-lg bg-cream p-2 font-semibold text-ink">
                2. Yün · 30°C
              </div>
            </div>
          </Link>

          {/* Kart D: Bebek Güvenliği */}
          <Link
            href="/care?tab=baby"
            className="glass-card w-[240px] shrink-0 rounded-[22px] border border-white/80 p-3.5 space-y-2 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-ink">Bebek Zıbın</span>
              <span className="rounded-full bg-denim-soft px-2 py-0.5 text-[10px] font-extrabold text-denim">
                9.5 · Güvenli
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="rounded-lg bg-terracotta-soft p-2 font-semibold text-terracotta">
                ✕ Yumuşatıcı yok
              </div>
              <div className="rounded-lg bg-sage-soft p-2 font-semibold text-sage-dark">
                ✓ Çift durulama
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. 2 Kısa Video (Yan Yana) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-serif text-base font-semibold text-ink">
            15 Saniyede Gör
          </h2>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-coral-dark">
            <Play className="h-3 w-3" />
            Videolar
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {DEMO_VIDEOS.map((vid) => (
            <div
              key={vid.id}
              className="glass-card overflow-hidden rounded-[22px] border border-white/80 shadow-2xs"
            >
              <div className="relative aspect-[9/15] w-full bg-[#0F241E]">
                <video
                  src={vid.src}
                  poster={vid.poster}
                  controls
                  playsInline
                  preload="none"
                  className="h-full w-full object-cover"
                />
                <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[9.5px] font-bold text-white backdrop-blur-xs">
                  {vid.badge}
                </span>
              </div>
              <p className="truncate px-3 py-2 text-center text-[11px] font-bold text-ink">
                {vid.title}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. İnteraktif Canlı Örnek Analiz (Tek Kart, Sekmeli) */}
      {activeSample && (
        <section className="glass-card rounded-[24px] border border-white/80 p-4 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-base font-semibold text-ink">
              Örnek Analizler
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                activeSample.badgeTone === "good"
                  ? "bg-emerald-soft text-emerald-brand"
                  : "bg-terracotta-soft text-terracotta"
              }`}
            >
              {activeSample.badgeText}
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {SAMPLE_LABEL_DEMOS.map((sample) => {
              const active = sample.id === activeSample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setSelectedSampleId(sample.id);
                  }}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "border-sage bg-sage text-white"
                      : "border-border-soft bg-surface text-ink-muted"
                  }`}
                >
                  {sample.title}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {activeSample.analysis.fibers.map((f, idx) => (
              <span
                key={idx}
                className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-bold text-ink"
              >
                %{f.percentage} {f.name}
              </span>
            ))}
          </div>

          <p className="text-xs font-medium leading-snug text-ink-muted">
            {activeSample.analysis.headline}
          </p>

          {activeSample.analysis.machine_setting && (
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-cream p-2 text-center text-[10.5px]">
              <div>
                <span className="block text-ink-subtle">Program</span>
                <strong className="text-ink">
                  {activeSample.analysis.machine_setting.program}
                </strong>
              </div>
              <div>
                <span className="block text-ink-subtle">Isı</span>
                <strong className="text-ink">
                  {activeSample.analysis.machine_setting.temperature}
                </strong>
              </div>
              <div>
                <span className="block text-ink-subtle">Kurutma</span>
                <strong className="text-ink">
                  {activeSample.analysis.machine_setting.drying}
                </strong>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 6. Alt 2 Kompakt Kısayol */}
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          href="/history?tab=compare"
          onClick={() => triggerHaptic(10)}
          className="glass-card flex items-center justify-between rounded-[20px] border border-white/80 px-3.5 py-3 text-xs font-bold text-ink shadow-2xs"
        >
          <span className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-denim" />
            <span>Kıyasla (VS)</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-ink-subtle" />
        </Link>

        <Link
          href="/guide"
          onClick={() => triggerHaptic(10)}
          className="glass-card flex items-center justify-between rounded-[20px] border border-white/80 px-3.5 py-3 text-xs font-bold text-ink shadow-2xs"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-amber" />
            <span>Rehber</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-ink-subtle" />
        </Link>
      </div>
    </div>
  );
}
