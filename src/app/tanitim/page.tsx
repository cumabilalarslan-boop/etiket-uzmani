"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Droplets,
  HelpCircle,
  Link2,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  WashingMachine,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { SAMPLE_LABEL_DEMOS } from "@/data/sampleLabels";
import { EngineerAvatar } from "@/components/brand/EngineerAvatar";
import { openOnboardingTour } from "@/components/onboarding/OnboardingModal";
import { useStudioTheme } from "@/components/theme/ThemeContext";
import { triggerHaptic } from "@/lib/haptics";

const WHY_CARDS = [
  {
    icon: Tag,
    tone: "bg-coral-soft text-coral-dark",
    title: "Fiyat her zaman kalite demek değil",
    body: "Mağazada 3.000 TL'ye satılan bir kazak %100 polyester veya akrilik çıkabiliyor. Etiketi 3 saniyede okutup terletme ve tüylenme riskini kasaya gitmeden gör.",
  },
  {
    icon: Droplets,
    tone: "bg-amber-soft text-amber",
    title: "Leke ve makine kazalarına son",
    body: "Yanlış su sıcaklığı kan lekesini sabitler, aseton asetat astarı eritir, yumuşatıcı spor kıyafeti bozar. Sadece fotoğraf çek — kumaşa zarar vermeden çöz.",
  },
  {
    icon: ShieldCheck,
    tone: "bg-sage-soft text-sage-dark",
    title: "Mühendis doğruluğu, herkesin dili",
    body: "Arka planda Tekstil Mühendisi kriterleri çalışır; ekranda ise mutfakta, mağazada veya çamaşır makinesinin başında 3 saniyede uygulanacak net Türkçe yazar.",
  },
];

const DEMO_VIDEOS = [
  {
    id: "xray",
    title: "X-Ray Kumaş Tarayıcı",
    subtitle: "3 saniyede kumaş içeriği, puan ve bakım kararı",
    src: "/videos/demo-xray.mp4",
    poster: "/videos/demo-xray-poster.jpg",
    badge: "15 sn · Sesli",
  },
  {
    id: "store",
    title: "Mağazada Gerçek Test",
    subtitle: "%80 Yün %20 Kaşmir kaban etiketini anında yakala",
    src: "/videos/demo-store.mp4",
    poster: "/videos/demo-store-poster.jpg",
    badge: "15 sn · Mağaza",
  },
];

export default function ShowcaseLandingPage() {
  const { theme } = useStudioTheme();
  const [expandedSampleId, setExpandedSampleId] = useState<string | null>(
    SAMPLE_LABEL_DEMOS[0]?.id ?? null
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = async () => {
    triggerHaptic(12);
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/tanitim`
        : "https://label-hunter-nine.vercel.app/tanitim";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Label Hunter — Kıyafet Etiketi & Acil Bakım Asistanı",
          text: "Etiketi 3 saniyede okut, kumaşın gerçek kalitesini gör; evde leke ve çamaşır kazalarını önle!",
          url: shareUrl,
        });
        return;
      } catch {
        // Kullanıcı paylaşımı iptal ettiyse sessizce geç
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5 pb-8">
      {/* 1. Vitrin Hero */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br ${theme.heroGradient} p-5 text-cream shadow-[0_18px_40px_-16px_rgba(22,39,34,0.7)]`}
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#D95338]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 left-4 h-36 w-36 rounded-full bg-[#E09F3E]/25 blur-3xl" />

        <div className="relative space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F7D794]">
              <Sparkles className="h-3 w-3" />
              <span>Label Hunter Vitrin</span>
            </span>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-semibold text-white transition hover:bg-white/25"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3 w-3 text-[#6EE7B7]" />
                  <span>Kopyalandı</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3 w-3" />
                  <span>Paylaş</span>
                </>
              )}
            </button>
          </div>

          <h1 className="font-serif text-[25px] font-semibold leading-[1.16] tracking-tight text-white">
            Etikette yazanı değil, kumaşın gerçeğini gör.
          </h1>

          <p className="text-xs leading-relaxed text-cream/85">
            Mağazada polyester tuzağına düşme, evde kahve lekesinde kumaşı yakma,
            makinede en sevdiğin kazağı çekme. Tek fotoğrafla 3 saniyede net karar al.
          </p>

          <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-sm">
            <EngineerAvatar size="sm" showVerified />
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-bold text-white">
                {APP_CONFIG.expert.fullName}
              </p>
              <p className="text-[10.5px] text-cream/80">
                {APP_CONFIG.expert.title} kriterleriyle · Herkesin anlayacağı dilde
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              href="/"
              onClick={() => triggerHaptic(14)}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-coral py-3 text-xs font-bold text-white shadow-md transition hover:bg-coral-dark active:scale-[0.98]"
            >
              <span>Hemen Dene</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/care"
              onClick={() => triggerHaptic(14)}
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/25 bg-white/12 py-3 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-[0.98]"
            >
              <Droplets className="h-3.5 w-3.5" />
              <span>Bakım Asistanı</span>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* 2. Neden Önemli? */}
      <section className="space-y-2.5">
        <div className="px-1">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-sage">
            Neden Label Hunter?
          </p>
          <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink">
            Hem cebini hem dolabını korur
          </h2>
        </div>

        <div className="space-y-2.5">
          {WHY_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="glass-card flex items-start gap-3 rounded-[22px] border border-white/80 p-4 shadow-2xs"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${card.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-ink">{card.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {card.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Tanıtım Videoları (Oynatılabilir Reels) */}
      <section className="space-y-2.5">
        <div className="flex items-end justify-between px-1">
          <div>
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-coral-dark">
              Videolu Gösterim
            </p>
            <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink">
              15 saniyede nasıl çalışır?
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-coral-soft px-2.5 py-1 text-[10px] font-bold text-coral-dark">
            <Play className="h-3 w-3" />
            İzle
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DEMO_VIDEOS.map((vid) => (
            <div
              key={vid.id}
              className="glass-card overflow-hidden rounded-[24px] border border-white/80 shadow-xs"
            >
              <div className="relative aspect-[9/16] max-h-[420px] w-full bg-[#0F241E]">
                <video
                  src={vid.src}
                  poster={vid.poster}
                  controls
                  playsInline
                  preload="none"
                  className="h-full w-full object-cover"
                />
                <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                  {vid.badge}
                </span>
              </div>
              <div className="p-3.5">
                <h3 className="text-xs font-bold text-ink">{vid.title}</h3>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                  {vid.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Uygulama İçindeki Araçlar — Görsel Özetler */}
      <section className="space-y-3">
        <div className="px-1">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-sage">
            Uygulama İçinde Neler Yapılıyor?
          </p>
          <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink">
            Görsel özetle 5 akıllı araç
          </h2>
        </div>

        {/* Kart 1: Etiket & Online Link Analizi Görsel Önizleme */}
        <Link
          href="/"
          onClick={() => triggerHaptic(10)}
          className="glass-card group block overflow-hidden rounded-[24px] border border-white/80 p-4 shadow-xs transition hover:border-sage/45 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1 text-[10px] font-extrabold text-sage-dark">
              <Camera className="h-3.5 w-3.5" />
              <span>Etiket Tara &amp; Online Link</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sage">
              Dene <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <h3 className="mt-2 font-serif text-base font-semibold text-ink">
            3 saniyede kalite puanı + lif grafiği
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Mağazada fotoğraf çek veya online ürün linkini yapıştır; kumaş oranını, F/P kararını ve makine ayarını anında gör.
          </p>

          {/* Mini Görsel Önizleme Kutusu */}
          <div className="mt-3 rounded-2xl border border-border-soft bg-cream/90 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-ink">
                Kaşmir Karışımlı Kaban
              </span>
              <span className="rounded-full bg-emerald-soft px-2 py-0.5 text-[10px] font-extrabold text-emerald-brand">
                8.8 / 10 · Alınabilir
              </span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-linen">
              <div className="h-full w-[80%] bg-sage" />
              <div className="h-full w-[20%] bg-amber" />
            </div>
            <div className="flex items-center justify-between text-[10.5px] font-semibold text-ink-muted">
              <span>%80 Yün · %20 Kaşmir</span>
              <span className="text-sage-dark">30°C Yünlü · Sererek Kurut</span>
            </div>
          </div>
        </Link>

        {/* Kart 2: Leke Acil Servisi Görsel Önizleme */}
        <Link
          href="/care"
          onClick={() => triggerHaptic(10)}
          className="glass-card group block overflow-hidden rounded-[24px] border border-white/80 p-4 shadow-xs transition hover:border-coral/45 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-2.5 py-1 text-[10px] font-extrabold text-coral-dark">
              <Droplets className="h-3.5 w-3.5" />
              <span>Leke Acil Servisi</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-coral-dark">
              Aç <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <h3 className="mt-2 font-serif text-base font-semibold text-ink">
            Tek fotoğrafla kumaşı yakmadan leke çıkar
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Seçenek seçmeden sadece lekeyi çek: ilk 30 saniye hamlesi, Sakın Yapma uyarıları ve ev malzemeleriyle adım adım plan.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2 text-[10.5px]">
            <div className="rounded-xl border border-terracotta/25 bg-terracotta-soft/85 p-2.5">
              <span className="block font-extrabold uppercase text-terracotta">
                ✕ Sakın Yapma
              </span>
              <span className="mt-0.5 block font-medium text-ink">
                Sıcak su değdirme, çitileme!
              </span>
            </div>
            <div className="rounded-xl border border-sage/20 bg-sage-soft/80 p-2.5">
              <span className="block font-extrabold uppercase text-sage-dark">
                ✓ İlk 30 Saniye
              </span>
              <span className="mt-0.5 block font-medium text-ink">
                Soğuk suyla arkadan akıt &amp; tamponla
              </span>
            </div>
          </div>
        </Link>

        {/* Kart 3: Birlikte Yıkanır mı? Görsel Önizleme */}
        <Link
          href="/care"
          onClick={() => triggerHaptic(10)}
          className="glass-card group block overflow-hidden rounded-[24px] border border-white/80 p-4 shadow-xs transition hover:border-sage/45 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-2.5 py-1 text-[10px] font-extrabold text-emerald-brand">
              <WashingMachine className="h-3.5 w-3.5" />
              <span>Birlikte Yıkanır mı?</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sage">
              Kontrol Et <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <h3 className="mt-2 font-serif text-base font-semibold text-ink">
            Çamaşır sepetini çek, renk ve çekme kazasını önle
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Kıyafetleri yan yana fotoğrafla; makine gruplarını, doğru dereceyi ve yumuşatıcı yasağını anında çıkar.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2 text-[10.5px]">
            <div className="rounded-xl border border-border-soft bg-cream p-2.5">
              <span className="block font-bold text-sage-dark">
                1. Makine · 40°C
              </span>
              <span className="mt-0.5 block text-ink-muted">
                Beyaz pamuk tişört
              </span>
            </div>
            <div className="rounded-xl border border-border-soft bg-cream p-2.5">
              <span className="block font-bold text-terracotta">
                2. Makine · 30°C Hassas
              </span>
              <span className="mt-0.5 block text-ink-muted">
                Yün kazak · Yumuşatıcı yok
              </span>
            </div>
          </div>
        </Link>

        {/* Kart 4 & 5: Kabin Kıyasla + Kumaş Rehberi kompakt 2'li */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/history?tab=compare"
            onClick={() => triggerHaptic(10)}
            className="glass-card flex flex-col justify-between rounded-[22px] border border-white/80 p-3.5 shadow-2xs transition hover:border-denim/40 active:scale-[0.98]"
          >
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-denim-soft text-denim">
                <Link2 className="h-4 w-4" />
              </span>
              <h3 className="mt-2 text-xs font-bold leading-snug text-ink">
                Kabin Modu (VS)
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                İki kıyafeti yan yana koy, hangisi fiyatını daha çok hak ediyor anında gör.
              </p>
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-bold text-denim">
              Kıyasla <ArrowRight className="h-3 w-3" />
            </span>
          </Link>

          <Link
            href="/guide"
            onClick={() => triggerHaptic(10)}
            className="glass-card flex flex-col justify-between rounded-[22px] border border-white/80 p-3.5 shadow-2xs transition hover:border-amber/40 active:scale-[0.98]"
          >
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-soft text-amber">
                <Sparkles className="h-4 w-4" />
              </span>
              <h3 className="mt-2 text-xs font-bold leading-snug text-ink">
                24 Kumaş Rehberi
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                Pamuktan kaşmire, viskondan elastana tüm liflerin artıları ve bakım sırları.
              </p>
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-bold text-amber">
              İncele <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>
      </section>

      {/* 5. Uygulama İçinden Gerçek Analiz Örnekleri */}
      <section className="space-y-2.5">
        <div className="px-1">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-denim">
            Örnek Çıktılar
          </p>
          <h2 className="mt-0.5 font-serif text-lg font-semibold text-ink">
            Uygulamanın yaptığı gerçek analizler
          </h2>
        </div>

        <div className="space-y-2.5">
          {SAMPLE_LABEL_DEMOS.map((sample) => {
            const isOpen = expandedSampleId === sample.id;
            const isGood = sample.badgeTone === "good";
            return (
              <div
                key={sample.id}
                className="glass-card overflow-hidden rounded-[22px] border border-white/80 shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setExpandedSampleId(isOpen ? null : sample.id);
                  }}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left"
                >
                  <div className="min-w-0">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        isGood
                          ? "bg-emerald-soft text-emerald-brand"
                          : "bg-terracotta-soft text-terracotta"
                      }`}
                    >
                      {sample.badgeText}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-ink">
                      {sample.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {sample.subtitle}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-border-soft/70 bg-cream/65 p-4">
                    <p className="text-xs font-bold text-ink">
                      {sample.analysis.headline}
                    </p>

                    {/* Lif Oranları */}
                    <div className="flex flex-wrap gap-1.5">
                      {sample.analysis.fibers.map((f, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-border-soft bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink"
                        >
                          %{f.percentage} {f.name} ({f.type})
                        </span>
                      ))}
                    </div>

                    {/* Mühendis Yorumu */}
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {sample.analysis.engineer_comment}
                    </p>

                    {/* Makine Ayarı */}
                    {sample.analysis.machine_setting && (
                      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-white/80 p-2 text-center text-[10.5px]">
                        <div>
                          <span className="block text-ink-subtle">Program</span>
                          <strong className="text-ink">
                            {sample.analysis.machine_setting.program}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-ink-subtle">Sıcaklık</span>
                          <strong className="text-ink">
                            {sample.analysis.machine_setting.temperature}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-ink-subtle">Kurutma</span>
                          <strong className="text-ink">
                            {sample.analysis.machine_setting.drying}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Alt Hızlı Başlangıç & Tur Tekrarı */}
      <section className="glass-card rounded-[26px] border border-sage/25 p-5 text-center space-y-3">
        <h2 className="font-serif text-lg font-semibold text-ink">
          İlk etiketini 3 saniyede test et
        </h2>
        <p className="text-xs leading-relaxed text-ink-muted">
          Üye olmadan hemen deneyebilir, beğenirsen tarama geçmişini güvenle
          saklayabilirsin.
        </p>
        <div className="space-y-2">
          <Link
            href="/"
            onClick={() => triggerHaptic(14)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage py-3.5 text-xs font-bold text-cream shadow-sm transition hover:bg-sage-dark active:scale-[0.99]"
          >
            <Camera className="h-4 w-4" />
            <span>Etiket Tarayıcıyı Aç</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              openOnboardingTour();
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold text-ink-muted transition hover:bg-cream hover:text-ink"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>3 Adımlı Kullanım Turunu İzle</span>
          </button>
        </div>
      </section>
    </div>
  );
}
