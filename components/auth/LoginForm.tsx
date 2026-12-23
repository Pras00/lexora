'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { loginSchema, type LoginInput } from '@/lib/validations/auth.schema';

type DemoRole = 'admin' | 'member';

interface DemoAccountPreview {
  label: string;
  email: string;
  key: string;
}

const IS_DEMO_UI_ENABLED =
  process.env.NODE_ENV !== 'production' &&
  process.env.NEXT_PUBLIC_ENABLE_DEMO_AUTH === 'true';

const DEMO_USERS: Record<DemoRole, DemoAccountPreview> = {
  admin: {
    label: 'Pustakawan',
    email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || 'admin@lexora.id',
    key: process.env.NEXT_PUBLIC_DEMO_ADMIN_KEY || '',
  },
  member: {
    label: 'Anggota',
    email: process.env.NEXT_PUBLIC_DEMO_MEMBER_EMAIL || 'member@lexora.id',
    key: process.env.NEXT_PUBLIC_DEMO_MEMBER_KEY || '',
  },
};

function resolveActiveDemo(
  email?: string,
  secret?: string
): DemoRole | null {
  if (!IS_DEMO_UI_ENABLED) return null;
  if (
    DEMO_USERS.admin.key &&
    email === DEMO_USERS.admin.email &&
    secret === DEMO_USERS.admin.key
  ) {
    return 'admin';
  }
  if (
    DEMO_USERS.member.key &&
    email === DEMO_USERS.member.email &&
    secret === DEMO_USERS.member.key
  ) {
    return 'member';
  }
  return null;
}

function getSafeRedirectPath(rawPath: string | null): string | null {
  if (!rawPath) return null;
  // Tolak protocol-relative (//), backslash (/\), atau karakter kontrol
  if (!/^\/(?![/\\])[\w\-./?=&%]+$/.test(rawPath)) {
    return null;
  }
  return rawPath;
}

export function LoginForm() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    control,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const watchedEmail = useWatch({ control, name: 'email' });
  const watchedPassword = useWatch({ control, name: 'password' });
  const activeDemo = resolveActiveDemo(watchedEmail, watchedPassword);
  const hasConfiguredDemoKeys =
    IS_DEMO_UI_ENABLED && Boolean(DEMO_USERS.admin.key || DEMO_USERS.member.key);

  const onSubmit = async (values: LoginInput) => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setErrorMsg(
          result.error || 'Email atau kata sandi tidak cocok. Silakan periksa kembali.'
        );
        setIsLoading(false);
        return;
      }

      const safeRedirect = getSafeRedirectPath(redirectTo);
      const targetUrl = safeRedirect || result.redirectPath || '/dashboard';
      router.push(targetUrl);
      router.refresh();
    } catch {
      setErrorMsg(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.'
      );
      setIsLoading(false);
    }
  };

  const fillDemoAccount = (role: DemoRole) => {
    const account = DEMO_USERS[role];
    if (!account.key) return;
    setValue('email', account.email, { shouldValidate: true, shouldDirty: true });
    setValue('password', account.key, { shouldValidate: true, shouldDirty: true });
    setErrorMsg(null);
    setFocus('email');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      {errorMsg && (
        <div
          role="alert"
          className="auth-alert-danger p-3.5 rounded-xl flex items-start gap-2.5 text-sm leading-snug"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Alamat Email */}
      <div>
        <label
          htmlFor="login-email"
          className="block text-sm font-medium mb-1.5"
        >
          Alamat email
        </label>
        <input
          id="login-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'login-email-error' : undefined}
          placeholder="nama@email.com"
          {...register('email')}
          className="auth-input w-full h-12 px-3.5 rounded-xl text-base sm:text-sm"
        />
        {errors.email && (
          <p
            id="login-email-error"
            className="text-xs font-medium mt-1.5 text-rose-700 dark:text-rose-300"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Kata Sandi */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label htmlFor="login-password" className="text-sm font-medium">
            Kata sandi
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-semibold auth-accent-link hover:underline py-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt"
          >
            Lupa sandi?
          </Link>
        </div>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            enterKeyHint="go"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            placeholder="Masukkan kata sandi"
            {...register('password')}
            className="auth-input w-full h-12 pl-3.5 pr-12 rounded-xl text-base sm:text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            aria-pressed={showPassword}
            className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-lg auth-muted hover:text-lib-ink dark:hover:text-lib-paper transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password && (
          <p
            id="login-password-error"
            className="text-xs font-medium mt-1.5 text-rose-700 dark:text-rose-300"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Tombol Masuk */}
      <button
        type="submit"
        disabled={isLoading}
        className="auth-btn-primary w-full h-12 mt-1 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-65 cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Memproses...</span>
          </>
        ) : (
          <span>Masuk</span>
        )}
      </button>

      {/* Mode Pratinjau Lokal (Nonaktif otomatis di production, tanpa kredensial hardcoded) */}
      {hasConfiguredDemoKeys && (
        <div className="pt-3.5 mt-3.5 border-t auth-rule space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold auth-muted">
              Mode pratinjau lokal · Akun demo
            </span>
            <span className="auth-muted">Ketuk untuk isi</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {(['admin', 'member'] as const).map((role) => {
              const account = DEMO_USERS[role];
              if (!account.key) return null;
              const isActive = activeDemo === role;
              const Icon = role === 'admin' ? ShieldCheck : UserCheck;

              return (
                <button
                  key={role}
                  type="button"
                  data-active={isActive}
                  onClick={() => fillDemoAccount(role)}
                  className="auth-demo-btn min-h-12 px-3 py-2 rounded-xl text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                          isActive ? 'auth-accent-link' : 'auth-muted'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{account.label}</span>
                    </span>
                    {isActive && (
                      <Check
                        className="w-3.5 h-3.5 auth-accent-link shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-[11px] auth-muted truncate mt-0.5">
                    {account.email}
                  </p>
                </button>
              );
            })}
          </div>

          <output className="block min-h-4 text-xs font-medium auth-accent-link">
            {activeDemo
              ? `Akun ${DEMO_USERS[activeDemo].label} siap. Tekan Masuk untuk melanjutkan.`
              : ''}
          </output>
        </div>
      )}
    </form>
  );
}
