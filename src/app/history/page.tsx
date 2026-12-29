"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Clock,
  Heart,
  Scale,
  ScanLine,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { CATEGORY_MAP, GARMENT_CATEGORIES } from "@/data/categories";
import { useAuth } from "@/components/auth/AuthContext";
import { GoogleSignInCard } from "@/components/auth/GoogleSignInCard";
import { useScanHistory } from "@/hooks/useScanHistory";
import { HistoryDetailView } from "@/components/history/HistoryDetailView";
import { CompareView } from "@/components/history/CompareView";
import type { GarmentCategoryId, VerdictLabel } from "@/types/analysis";

type VerdictFilter = "all" | VerdictLabel;
type HistoryTabMode = "list" | "compare";

const VERDICT_FILTERS: { id: VerdictFilter; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "Alınabilir", label: "Alınabilir" },
  { id: "Dikkatli Ol", label: "Dikkatli Ol" },
  { id: "Uzak Dur", label: "Uzak Dur" },
];

const VERDICT_PILL_STYLE: Record<VerdictLabel, string> = {
  Alınabilir: "bg-emerald-soft text-emerald-brand",
  "Dikkatli Ol": "bg-amber-soft text-amber",
  "Uzak Dur": "bg-terracotta-soft text-terracotta",
};

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "short",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HistoryPage() {
  const { user, isAuthLoading } = useAuth();
  const [tabMode, setTabMode] = useState<HistoryTabMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [verdictFilter, setVerdictFilter] = useState<VerdictFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<GarmentCategoryId | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "compare") {
        setTabMode("compare");
      }
    } catch {
      // ignore
    }
  }, []);

  const {
    scans: allScans,
    isLoading,
    toggleFavorite,
    deleteScan,
    updateTitle,
  } = useScanHistory();

  const filteredScans = useMemo(() => {
    const q = searchQuery.toLocaleLowerCase("tr-TR").trim();
    return allScans.filter((record) => {
      if (favoritesOnly && !record.isFavorite) return false;
      if (categoryFilter !== "all" && record.category !== categoryFilter) return false;
      if (verdictFilter !== "all" && record.analysis.verdict !== verdictFilter) return false;
      if (q) {
        const haystack = [
          record.customTitle ?? "",
          record.analysis.headline ?? "",
          record.analysis.engineer_comment ?? "",
          record.analysis.story_summary ?? "",
          CATEGORY_MAP[record.category]?.label ?? "",
          ...(record.analysis.fibers?.map((f) => f.name) ?? []),
        ]
          .join(" ")
          .toLocaleLowerCase("tr-TR");
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allScans, searchQuery, favoritesOnly, categoryFilter, verdictFilter]);

  const selectedRecord = useMemo(
    () => (selectedId ? allScans.find((s) => s.id === selectedId) ?? null : null),
    [allScans, selectedId]
  );

  const hasActiveFilter =
    favoritesOnly ||
    verdictFilter !== "all" ||
    categoryFilter !== "all" ||
    searchQuery.trim().length > 0;

  if (selectedRecord) {
    return (
      <HistoryDetailView
        record={selectedRecord}
        onBack={() => setSelectedId(null)}
        onToggleFavorite={toggleFavorite}
        onUpdateTitle={updateTitle}
        onDelete={deleteScan}
      />
    );
  }

  return (
    <div className="space-y-4">
      <section className="flex items-end justify-between gap-2 rounded-[24px] bg-gradient-to-br from-[#D95338] via-[#B94632] to-[#1D5B4C] p-5 text-cream shadow-sm">
        <div>
          <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F7D794]">
            Arşiv & Kıyaslama
          </span>
          <h1 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-white">
            {tabMode === "compare" ? "İki Etiketi Kıyasla" : "Tarama Geçmişim"}
          </h1>
        </div>
        {user && allScans.length > 0 && (
          <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold text-white">
            {allScans.length} kayıt
          </span>
        )}
      </section>

      {/* Geçmişim / Kıyasla A vs B Sekme Seçici */}
      <div className="glass-card grid grid-cols-2 gap-1.5 rounded-2xl border border-white/80 p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setTabMode("list")}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            tabMode === "list"
              ? "bg-coral text-white shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Geçmişim</span>
        </button>
        <button
          type="button"
          onClick={() => setTabMode("compare")}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            tabMode === "compare"
              ? "bg-coral text-white shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Scale className="h-4 w-4" />
          <span>Kıyasla (A vs B)</span>
        </button>
      </div>

      {tabMode === "compare" ? (
        <CompareView scans={allScans} />
      ) : isAuthLoading || isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-2xl border border-border-soft bg-surface"
            />
          ))}
        </div>
      ) : !user ? (
        <div className="space-y-3">
          <div className="glass-card flex flex-col items-center rounded-[28px] border border-white/80 px-6 py-9 text-center shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-soft text-sage">
              <Clock className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <h2 className="mt-4 font-serif text-lg font-semibold text-ink">
              Henüz kayıtlı bir etiketin yok
            </h2>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
              İlk 3 etiketini üye olmadan hemen tarayabilirsin. Geçmişini ve favorilerini cihazlar
              arasında saklamak istersen aşağıdan Google ile giriş yapabilirsin.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-coral px-5 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-coral-dark"
            >
              <ScanLine className="h-4 w-4" strokeWidth={1.9} />
              <span>İlk Etiketini Tara</span>
            </Link>
          </div>
          <GoogleSignInCard
            title="Geçmişini Hesabında Sakla"
            description="Google hesabınla giriş yaparak taradığın tüm etiketleri, favorilerini ve Gardırop Karneni güvenle sakla."
          />
        </div>
      ) : allScans.length === 0 ? (
        <div className="glass-card flex flex-col items-center rounded-[28px] border border-white/80 px-6 py-12 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-soft text-sage">
            <Clock className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h2 className="mt-4 font-serif text-lg font-semibold text-ink">
            Henüz taranmış bir etiket yok
          </h2>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
            İlk kıyafet etiketini taradığında kumaş puanı, lif dağılımı ve yıkama tercümesi
            otomatik olarak burada saklanır.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-coral px-5 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-coral-dark"
          >
            <ScanLine className="h-4 w-4" strokeWidth={1.9} />
            <span>İlk Etiketini Tara</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kumaş, başlık veya not ara..."
                className="w-full rounded-2xl border border-border-soft bg-surface py-2.5 pl-10 pr-3.5 text-xs text-ink placeholder:text-ink-subtle focus:border-sage focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              aria-pressed={favoritesOnly}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold transition active:scale-95 ${
                favoritesOnly
                  ? "border-terracotta/30 bg-terracotta-soft text-terracotta"
                  : "border-border-soft bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? "fill-current" : ""}`} />
              <span>Favori</span>
            </button>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {VERDICT_FILTERS.map((v) => {
              const active = verdictFilter === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVerdictFilter(v.id)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "border-ink bg-ink text-cream"
                      : "border-border-soft bg-surface text-ink-muted hover:border-ink/30"
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-ink-subtle mr-0.5" />
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                categoryFilter === "all"
                  ? "border-sage bg-sage text-cream"
                  : "border-border-soft bg-surface text-ink-muted hover:border-sage/40"
              }`}
            >
              Tüm Kategoriler
            </button>
            {GARMENT_CATEGORIES.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                    active
                      ? "border-sage bg-sage text-cream"
                      : "border-border-soft bg-surface text-ink-muted hover:border-sage/40"
                  }`}
                >
                  {cat.shortLabel}
                </button>
              );
            })}
          </div>

          {filteredScans.length === 0 ? (
            <div className="rounded-2xl border border-border-soft bg-surface p-6 text-center space-y-2">
              <p className="text-sm font-medium text-ink">
                Seçilen filtrelere uyan kayıt bulunamadı.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setFavoritesOnly(false);
                    setVerdictFilter("all");
                    setCategoryFilter("all");
                  }}
                  className="text-xs font-semibold text-sage underline underline-offset-4"
                >
                  Filtreleri temizle
                </button>
              )}
            </div>
          ) : (
            <AnimatePresence initial={false}>
              <div className="space-y-3">
                {filteredScans.map((record, idx) => {
                  const categoryLabel = CATEGORY_MAP[record.category]?.shortLabel ?? "Diğer";
                  const fiberLine = record.analysis.fibers
                    .slice(0, 3)
                    .map((f) => `%${f.percentage} ${f.name}`)
                    .join(" · ");
                  const scoreText = Number.isInteger(record.analysis.overall_score)
                    ? String(record.analysis.overall_score)
                    : record.analysis.overall_score.toFixed(1);

                  return (
                    <motion.article
                      key={record.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ delay: Math.min(idx * 0.03, 0.2) }}
                      onClick={() => setSelectedId(record.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(record.id);
                        }
                      }}
                      className="group flex cursor-pointer items-center gap-3.5 rounded-[22px] border border-border-soft bg-surface p-3.5 shadow-[0_1px_3px_rgba(26,26,26,0.03)] transition hover:border-sage/45 active:scale-[0.99]"
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border-soft bg-linen">
                        {record.thumbnailDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={record.thumbnailDataUrl}
                            alt={record.customTitle || record.analysis.headline}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-ink-subtle">
                            <ScanLine className="h-5 w-5" />
                          </div>
                        )}
                        <span className="absolute bottom-1 right-1 rounded-lg bg-ink/85 px-1.5 py-0.5 font-serif text-[11px] font-semibold text-cream">
                          {scoreText}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              VERDICT_PILL_STYLE[record.analysis.verdict] ??
                              VERDICT_PILL_STYLE["Dikkatli Ol"]
                            }`}
                          >
                            {record.analysis.verdict}
                          </span>
                          <span className="truncate text-[10px] font-medium text-ink-subtle">
                            {categoryLabel} · {formatShortDate(record.createdAt)}
                          </span>
                        </div>

                        <h2 className="truncate font-serif text-[15px] font-semibold text-ink">
                          {record.customTitle || record.analysis.headline}
                        </h2>

                        {fiberLine && (
                          <p className="truncate text-[11px] text-ink-muted">{fiberLine}</p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void toggleFavorite(record.id);
                          }}
                          aria-label={
                            record.isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"
                          }
                          className={`flex h-8 w-8 items-center justify-center rounded-full transition active:scale-90 ${
                            record.isFavorite
                              ? "bg-terracotta-soft text-terracotta"
                              : "text-ink-subtle hover:bg-linen hover:text-ink"
                          }`}
                        >
                          <Heart
                            className={`h-4 w-4 ${record.isFavorite ? "fill-current" : ""}`}
                          />
                        </button>
                        <ChevronRight className="h-4 w-4 text-ink-subtle transition group-hover:translate-x-0.5 group-hover:text-sage" />
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </AnimatePresence>
          )}
        </>
      )}
    </div>
  );
}
