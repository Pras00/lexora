'use client';

import Link from 'next/link';
import { AlertTriangle, RotateCcw, LayoutDashboard } from 'lucide-react';

export default function UserError({
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  return (
    <div className="min-h-[60dvh] flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-bold text-foreground mb-1.5">
          Terjadi Kendala Saat Memuat Halaman
        </h1>
        <p className="text-sm text-muted leading-relaxed mb-6">
          Data belum dapat dimuat saat ini. Silakan coba lagi atau kembali ke dashboard anggota.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-11 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-11 rounded-xl border border-border bg-surface text-foreground text-sm font-semibold hover:bg-surface-secondary transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
            <span>Ke Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
