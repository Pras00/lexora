'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorPageProps {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}

export default function AppError({ error, reset }: Readonly<ErrorPageProps>) {
  useEffect(() => {
    console.error('[Lexora] Runtime boundary caught error:', error);
  }, [error]);

  return (
    <main className="auth-root min-h-dvh flex items-center justify-center px-6 py-12 text-center">
      <div className="max-w-md w-full space-y-5">
        <div className="w-12 h-12 rounded-2xl auth-alert-danger flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">
            Terjadi gangguan sementara
          </h1>
          <p className="text-sm auth-muted leading-relaxed">
            Halaman tidak dapat dimuat dengan sempurna. Silakan coba muat ulang atau kembali ke beranda.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={reset}
            className="auth-btn-primary w-full sm:w-auto h-11 px-5 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
          <Link
            href="/"
            className="auth-demo-btn w-full sm:w-auto h-11 px-5 inline-flex items-center justify-center rounded-xl text-sm font-semibold"
          >
            Ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
