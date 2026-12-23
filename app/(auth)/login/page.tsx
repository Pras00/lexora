import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';

export const metadata: Metadata = {
  title: 'Masuk — Lexora',
  description:
    'Masuk ke akun pemustaka Lexora untuk mengecek stok rak, reservasi buku fisik, dan mengambil pinjaman dengan kode QR.',
};

export default function LoginPage() {
  return (
    <AuthSplitLayout
      variant="login"
      title="Masuk ke Lexora"
      subtitle="Lanjutkan reservasi buku dan pantau aktivitas peminjaman Anda."
      footerText="Belum punya kartu anggota?"
      footerLinkText="Daftar sekarang"
      footerLinkHref="/register"
    >
      <Suspense
        fallback={
          <div className="py-12 flex items-center justify-center text-sm auth-muted">
            Memuat formulir masuk...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
