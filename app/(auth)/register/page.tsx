import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';

export const metadata: Metadata = {
  title: 'Daftar Anggota — Lexora',
  description:
    'Buat kartu anggota digital Lexora secara gratis untuk mulai meminjam 500+ koleksi buku fisik.',
};

export default function RegisterPage() {
  return (
    <AuthSplitLayout
      variant="register"
      title="Buat kartu anggota"
      subtitle="Daftar kurang dari satu menit. Akun langsung aktif untuk meminjam buku fisik."
      footerText="Sudah punya akun?"
      footerLinkText="Masuk di sini"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthSplitLayout>
  );
}
