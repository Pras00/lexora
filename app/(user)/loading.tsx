export default function UserLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Memuat halaman">
      <div className="pb-5 border-b border-border space-y-2.5">
        <div className="h-7 w-56 rounded-lg bg-surface-secondary" />
        <div className="h-4 w-80 max-w-full rounded-md bg-surface-secondary" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-border bg-surface" />
    </div>
  );
}
