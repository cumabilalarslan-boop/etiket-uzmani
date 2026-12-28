import Link from "next/link";
import { ScanLine } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center rounded-[28px] border border-border-soft bg-surface px-6 py-12 text-center shadow-xs">
      <span className="font-serif text-4xl font-semibold text-sage">404</span>
      <h1 className="mt-2 font-serif text-xl font-semibold text-ink">
        Aradığınız sayfa bulunamadı
      </h1>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
        Ana ekrana dönüp kıyafet etiketinizi taramaya devam edebilirsiniz.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-sage px-5 py-3 text-xs font-semibold text-cream transition hover:bg-sage-dark"
      >
        <ScanLine className="h-4 w-4" />
        <span>Etiket Tarayıcıya Dön</span>
      </Link>
    </div>
  );
}
