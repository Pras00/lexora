'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from '@/lib/validations/auth.schema';

export function ForgotPasswordForm() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 450));
      setSubmittedEmail(values.email.trim().toLowerCase());
    } catch {
      setErrorMsg('Gagal memproses permintaan. Silakan coba lagi beberapa saat lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  if (submittedEmail) {
    return (
      <output className="block auth-alert-success p-6 rounded-2xl space-y-4">
        <div className="w-11 h-11 rounded-full bg-emerald-600/15 dark:bg-emerald-400/20 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-base font-bold">Permintaan dicatat</h2>
          <p className="text-sm leading-relaxed opacity-90">
            Pengiriman tautan reset email otomatis belum diaktifkan pada server ini. Untuk
            memulihkan akses akun{' '}
            <strong className="font-semibold break-all">{submittedEmail}</strong>, silakan
            hubungi pustakawan di loket sirkulasi (Senin–Jumat, 08.00–16.30 WIB).
          </p>
        </div>
        <Link
          href="/login"
          className="auth-btn-primary w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke halaman masuk</span>
        </Link>
      </output>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="auth-alert-danger p-3.5 rounded-xl flex items-start gap-2.5 text-sm leading-snug"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="forgot-email"
          className="block text-sm font-medium mb-1.5"
        >
          Email akun terdaftar
        </label>
        <input
          id="forgot-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'forgot-email-error' : undefined}
          placeholder="nama@email.com"
          {...register('email')}
          className="auth-input w-full h-12 px-3.5 rounded-xl text-base sm:text-sm"
        />
        {errors.email && (
          <p
            id="forgot-email-error"
            className="text-xs font-medium mt-1.5 text-rose-700 dark:text-rose-300"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="auth-btn-primary w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-65 cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Memproses...</span>
          </>
        ) : (
          <span>Minta bantuan pemulihan</span>
        )}
      </button>

      <footer className="mt-5 pt-4 border-t auth-rule text-center text-sm auth-muted">
        <span>Sudah ingat kata sandi?</span>{' '}
        <Link
          href="/login"
          className="font-semibold auth-accent-link hover:underline inline-block py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt rounded"
        >
          Kembali masuk
        </Link>
      </footer>
    </form>
  );
}
