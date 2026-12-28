export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Sayfa yükleniyor">
      <div className="space-y-2">
        <div className="h-3 w-28 animate-pulse rounded-full bg-border-soft" />
        <div className="h-7 w-56 animate-pulse rounded-xl bg-border-soft" />
      </div>
      <div className="h-44 animate-pulse rounded-[28px] border border-border-soft bg-surface" />
      <div className="h-28 animate-pulse rounded-[24px] border border-border-soft bg-surface" />
    </div>
  );
}
