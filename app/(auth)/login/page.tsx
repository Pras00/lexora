import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Masuk — Lexora',
  description:
    'Masuk ke akun pemustaka Lexora untuk mengecek stok rak, reservasi buku fisik, dan mengambil pinjaman dengan kode QR.',
};

export default function LoginPage() {
  return (
    <section>
      <header className="mb-4">
        <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight leading-tight">
          Masuk ke Lexora
        </h1>
        <p className="text-sm auth-muted mt-1 leading-snug">
          Lanjutkan reservasi buku dan pantau peminjaman Anda.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="py-12 flex items-center justify-center text-sm auth-muted">
            Memuat formulir masuk...
          </div>
        }
      >
        <LoginForm />
      </Suspense>

      <footer className="mt-4 pt-3.5 border-t auth-rule text-center text-sm auth-muted">
        <span>Belum punya kartu anggota?</span>{' '}
        <Link
          href="/register"
          className="font-semibold auth-accent-link hover:underline inline-block py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt dark:focus-visible:ring-indigo-400 rounded"
        >
          Daftar sekarang
        </Link>
      </footer>
    </section>
  );
}
