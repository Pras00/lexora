import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';

export const metadata: Metadata = {
  title: 'Lupa Kata Sandi — Lexora',
  description:
    'Minta bantuan pemulihan akses akun dan kartu anggota perpustakaan fisik Lexora.',
};

export default function ForgotPasswordPage() {
  return (
    <AuthSplitLayout
      variant="forgot"
      title="Pulihkan kata sandi"
      subtitle="Masukkan email terdaftar untuk meminta bantuan pemulihan akses akun."
    >
      <ForgotPasswordForm />
    </AuthSplitLayout>
  );
}
