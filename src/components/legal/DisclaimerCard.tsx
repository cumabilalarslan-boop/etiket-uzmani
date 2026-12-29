"use client";

import { useState } from "react";
import { ChevronDown, Scale, ShieldAlert } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";
import { triggerHaptic } from "@/lib/haptics";

interface DisclaimerCardProps {
  variant?: "compact" | "full";
}

const DISCLAIMER_ITEMS = [
  {
    title: "Genel Bilgilendirme ve Uzman Kriterleri",
    body: `${APP_CONFIG.name} değerlendirme kriterleri ${APP_CONFIG.expert.title} ${APP_CONFIG.expert.fullName}'ın uzmanlığıyla kurgulanmıştır. Anlık kumaş puanları, lif yorumları ve önerilen makine ayarları yapay zekâ destekli genel bilgilendirme niteliğindedir; akredite tekstil laboratuvarı testi veya kesin mühendislik raporu yerine geçmez.`,
  },
  {
    title: "Yıkama ve Bakım Sorumluluğu",
    body: "Yıkama, kurutma, ütüleme ve kuru temizleme işlemlerinde her zaman ürünün kendi etiketindeki resmî üretici talimatları esas alınmalıdır. Olası çekme, renk solması veya form kaybı gibi durumlardan uygulama veya danışman sorumlu tutulamaz.",
  },
  {
    title: "Fiyat / Kalite Değerlendirmesi",
    body: "Fiyat/performans yorumları marka değeri, işçilik, dikim kalitesi ve tasarımdan bağımsız olarak yalnızca kumaş içeriğine dayalı genel piyasa değerlendirmesidir; ticari veya finansal tavsiye değildir.",
  },
  {
    title: "Cilt Hassasiyeti ve Sağlık",
    body: "Hassas cilt, alerji veya bebek/çocuk giyimi kapsamındaki uyarılar tıbbi ya da dermatolojik tavsiye değildir. Alerjik reaksiyon riskinde uzman hekime danışınız.",
  },
  {
    title: "Marka Bağımsızlığı ve Jenerik Lif Adları",
    body: "Uygulama, analiz edilen ürün veya mağazalarla herhangi bir ticari bağ taşımaz. Lif adlandırmalarında ticari marka adları yerine uluslararası jenerik lif isimleri (örn. Elastan, Modal, Lyocell) esas alınır.",
  },
];

export function DisclaimerCard({ variant = "compact" }: DisclaimerCardProps) {
  const [expanded, setExpanded] = useState(false);

  if (variant === "compact") {
    return (
      <aside
        aria-label="Yasal uyarı ve sorumluluk reddi"
        className="rounded-2xl border border-border-soft/80 bg-cream/85 px-3.5 py-3 text-[11px] leading-relaxed text-ink-muted"
      >
        <div className="flex items-start gap-2">
          <ShieldAlert
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle"
            strokeWidth={1.85}
          />
          <div className="space-y-1">
            <p>
              <strong className="font-semibold text-ink">Yasal Uyarı:</strong>{" "}
              Değerlendirme kriterleri {APP_CONFIG.expert.title}{" "}
              {APP_CONFIG.expert.fullName}&apos;ın uzmanlığıyla kurgulanmıştır; anlık
              sonuçlar yapay zekâ destekli genel bilgilendirme amaçlıdır ve
              laboratuvar testi veya resmî üretici bakım talimatı yerine geçmez.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <section
      aria-label="Yasal uyarı ve sorumluluk reddi"
      className="glass-card overflow-hidden rounded-2xl border border-white/80"
    >
      <button
        type="button"
        onClick={() => {
          triggerHaptic(10);
          setExpanded((prev) => !prev);
        }}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-cream/50"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-soft text-amber">
            <Scale className="h-4.5 w-4.5" strokeWidth={1.85} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink">
              Yasal Uyarı &amp; Sorumluluk Reddi
            </h2>
            <p className="truncate text-[11px] text-ink-muted">
              Yapay zekâ analizi, bakım sorumluluğu ve marka bağımsızlığı
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 ${
            expanded ? "rotate-180 text-sage" : ""
          }`}
          strokeWidth={1.9}
        />
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-border-soft px-4 py-4">
          {DISCLAIMER_ITEMS.map((item) => (
            <div key={item.title} className="space-y-0.5">
              <h3 className="text-xs font-semibold text-ink">{item.title}</h3>
              <p className="text-[11.5px] leading-relaxed text-ink-muted">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
