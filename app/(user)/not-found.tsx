import Link from 'next/link';
import { BookOpen, ArrowLeft } from 'lucide-react';

export default function UserNotFound() {
  return (
    <div className="min-h-[60dvh] flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-accent-subtle text-primary dark:text-indigo-300 flex items-center justify-center mx-auto mb-4">
          <BookOpen className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-bold text-foreground mb-1.5">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-muted leading-relaxed mb-6">
          Data buku, pengajuan, atau pinjaman yang Anda cari tidak tersedia atau sudah dipindahkan.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <Link
            href="/catalog"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-11 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Jelajahi Katalog</span>
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-11 rounded-xl border border-border bg-surface text-foreground text-sm font-semibold hover:bg-surface-secondary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Ke Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
