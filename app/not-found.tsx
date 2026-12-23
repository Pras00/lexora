import Link from 'next/link';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { LexoraLogo } from '@/components/shared/LexoraLogo';

export default function NotFound() {
  return (
    <main className="auth-root min-h-dvh flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="max-w-md w-full space-y-6">
        <div className="flex justify-center">
          <Link href="/" aria-label="Beranda Lexora">
            <LexoraLogo size="md" />
          </Link>
        </div>

        <div className="space-y-2">
          <p className="lib-index-label text-xs font-bold auth-accent-link">
            404 · HALAMAN TIDAK DITEMUKAN
          </p>
          <h1 className="font-land-display text-3xl sm:text-4xl font-bold tracking-tight">
            Rak yang Anda cari tidak tersedia.
          </h1>
          <p className="text-sm auth-muted leading-relaxed">
            Halaman atau tautan yang Anda buka mungkin telah dipindahkan, dihapus, atau alamat URL-nya kurang tepat.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="auth-btn-primary w-full sm:w-auto h-11 px-5 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/catalog"
            className="auth-demo-btn w-full sm:w-auto h-11 px-5 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Jelajahi Katalog</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
