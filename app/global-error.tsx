'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}

export default function GlobalError({
  error,
  reset,
}: Readonly<GlobalErrorProps>) {
  useEffect(() => {
    console.error('[Lexora] Global error boundary:', error);
  }, [error]);

  return (
    <html lang="id">
      <body className="min-h-dvh bg-slate-50 text-slate-900 flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full text-center space-y-4">
          <h1 className="text-2xl font-bold tracking-tight">
            Layanan Lexora mengalami kendala
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Silakan muat ulang halaman ini. Jika kendala terus berlanjut, hubungi petugas perpustakaan.
          </p>
          <button
            type="button"
            onClick={reset}
            className="h-11 px-5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-bold cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      </body>
    </html>
  );
}
