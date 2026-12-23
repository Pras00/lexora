import type { Metadata } from 'next';
import Link from 'next/link';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata: Metadata = {
  title: 'Daftar Anggota — Lexora',
  description:
    'Buat kartu anggota digital Lexora secara gratis untuk mulai meminjam 500+ koleksi buku fisik.',
};

export default function RegisterPage() {
  return (
    <section>
      <header className="mb-4 lg:mb-3.5">
        <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight leading-tight">
          Buat kartu anggota
        </h1>
        <p className="text-sm auth-muted mt-1 leading-snug">
          Gratis &amp; langsung aktif untuk meminjam buku fisik.
        </p>
      </header>

      <RegisterForm />

      <footer className="mt-4 lg:mt-3.5 pt-3.5 lg:pt-3 border-t auth-rule text-center text-sm auth-muted">
        <span>Sudah punya akun?</span>{' '}
        <Link
          href="/login"
          className="font-semibold auth-accent-link hover:underline inline-block py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt dark:focus-visible:ring-indigo-400 rounded"
        >
          Masuk di sini
        </Link>
      </footer>
    </section>
  );
}
