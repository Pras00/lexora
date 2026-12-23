import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Lupa Kata Sandi — Lexora',
  description:
    'Minta bantuan pemulihan akses akun dan kartu anggota perpustakaan fisik Lexora.',
};

export default function ForgotPasswordPage() {
  return (
    <section>
      <header className="mb-5">
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight leading-tight">
          Pulihkan kata sandi
        </h1>
        <p className="text-sm auth-muted mt-1 leading-relaxed">
          Masukkan email terdaftar untuk meminta bantuan pemulihan akses akun.
        </p>
      </header>

      <ForgotPasswordForm />
    </section>
  );
}
