'use client';

import { useState, type ReactNode } from 'react';
import { useForm, useWatch, type UseFormRegisterReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { registerSchema, type RegisterInput } from '@/lib/validations/auth.schema';

function RegisterSuccessCard({ email }: Readonly<{ email: string }>) {
  return (
    <output className="block auth-alert-success p-6 rounded-2xl space-y-4">
      <div className="w-11 h-11 rounded-full bg-emerald-600/15 dark:bg-emerald-400/20 flex items-center justify-center">
        <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-base font-bold">Akun Anda sudah aktif</h2>
        <p className="text-sm leading-relaxed opacity-90">
          Kartu anggota digital Anda siap digunakan. Silakan masuk menggunakan email{' '}
          <strong className="font-semibold break-all">{email}</strong> dan kata
          sandi yang baru didaftarkan.
        </p>
      </div>
      <Link
        href="/login"
        className="auth-btn-primary w-full h-12 inline-flex items-center justify-center rounded-xl text-sm font-bold"
      >
        Masuk ke akun
      </Link>
    </output>
  );
}

function PasswordConfirmHint({
  confirmLength,
  passwordsMatch,
}: Readonly<{ confirmLength: number; passwordsMatch: boolean }>) {
  let colorClass = 'auth-muted';
  let text = '';

  if (confirmLength > 0) {
    colorClass = passwordsMatch
      ? 'text-lib-sage dark:text-emerald-300 font-medium'
      : 'text-rose-700 dark:text-rose-300 font-medium';
    text = passwordsMatch ? 'Sandi cocok' : 'Belum cocok';
  }

  return (
    <p
      id="register-confirm-hint"
      className={`text-xs mt-1 min-h-4 inline-flex items-center gap-1 ${colorClass}`}
    >
      {passwordsMatch && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{text}</span>
    </p>
  );
}

interface PasswordFieldProps {
  readonly id: string;
  readonly label: string;
  readonly placeholder: string;
  readonly enterKeyHint: 'next' | 'done';
  readonly show: boolean;
  readonly onToggleShow: () => void;
  readonly showLabel: string;
  readonly hideLabel: string;
  readonly errorId: string;
  readonly hintId: string;
  readonly errorMessage?: string;
  readonly hint: ReactNode;
  readonly registration: UseFormRegisterReturn;
}

function PasswordField({
  id,
  label,
  placeholder,
  enterKeyHint,
  show,
  onToggleShow,
  showLabel,
  hideLabel,
  errorId,
  hintId,
  errorMessage,
  hint,
  registration,
}: Readonly<PasswordFieldProps>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1.5 lg:mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete="new-password"
          enterKeyHint={enterKeyHint}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? errorId : hintId}
          placeholder={placeholder}
          {...registration}
          className="auth-input w-full h-12 lg:h-10.5 pl-3.5 pr-12 lg:pr-11 rounded-xl text-base sm:text-sm"
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={show ? hideLabel : showLabel}
          aria-pressed={show}
          className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 lg:w-9 lg:h-9 flex items-center justify-center rounded-lg auth-muted hover:text-lib-ink dark:hover:text-lib-paper transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt"
        >
          {show ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {errorMessage ? (
        <p
          id={errorId}
          className="text-xs font-medium mt-1.5 text-rose-700 dark:text-rose-300"
        >
          {errorMessage}
        </p>
      ) : (
        hint
      )}
    </div>
  );
}

function PasswordLengthHint({ hasMinLength }: Readonly<{ hasMinLength: boolean }>) {
  return (
    <p
      id="register-password-hint"
      className={`text-xs mt-1 inline-flex items-center gap-1 ${
        hasMinLength ? 'text-lib-sage dark:text-emerald-300 font-medium' : 'auth-muted'
      }`}
    >
      {hasMinLength && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>Minimal 6 karakter</span>
    </p>
  );
}

function RegisterTextField({
  id,
  label,
  type = 'text',
  inputMode,
  autoComplete,
  autoCapitalize,
  autoCorrect,
  spellCheck,
  placeholder,
  errorId,
  errorMessage,
  registration,
}: Readonly<{
  id: string;
  label: ReactNode;
  type?: 'text' | 'email' | 'tel';
  inputMode?: 'email' | 'tel';
  autoComplete: string;
  autoCapitalize?: string;
  autoCorrect?: string;
  spellCheck?: boolean;
  placeholder: string;
  errorId: string;
  errorMessage?: string;
  registration: UseFormRegisterReturn;
}>) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1.5 lg:mb-1">
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        spellCheck={spellCheck}
        enterKeyHint="next"
        aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? errorId : undefined}
        placeholder={placeholder}
        {...registration}
        className="auth-input w-full h-12 lg:h-10.5 px-3.5 rounded-xl text-base sm:text-sm"
      />
      {errorMessage && (
        <p
          id={errorId}
          className="text-xs font-medium mt-1 text-rose-700 dark:text-rose-300"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export function RegisterForm() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = useWatch({ control, name: 'password' }) || '';
  const confirmValue = useWatch({ control, name: 'confirmPassword' }) || '';
  const hasMinLength = passwordValue.length >= 6;
  const passwordsMatch =
    confirmValue.length > 0 &&
    passwordValue.length > 0 &&
    passwordValue === confirmValue;

  const onSubmit = async (values: RegisterInput) => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(
          data.error || 'Pendaftaran belum berhasil. Silakan periksa kembali data Anda.'
        );
        return;
      }

      setRegisteredEmail(values.email.trim().toLowerCase());
      setIsSuccess(true);
    } catch {
      setErrorMsg(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return <RegisterSuccessCard email={registeredEmail} />;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 lg:space-y-2.5">
      {errorMsg && (
        <div
          role="alert"
          className="auth-alert-danger p-3.5 rounded-xl flex items-start gap-2.5 text-sm leading-snug"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <RegisterTextField
        id="register-name"
        label="Nama lengkap"
        autoComplete="name"
        placeholder="Nama sesuai kartu identitas"
        errorId="register-name-error"
        errorMessage={errors.fullName?.message}
        registration={register('fullName')}
      />

      <RegisterTextField
        id="register-email"
        label="Alamat email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder="nama@email.com"
        errorId="register-email-error"
        errorMessage={errors.email?.message}
        registration={register('email')}
      />

      <RegisterTextField
        id="register-phone"
        label={
          <>
            Nomor telepon <span className="text-xs font-normal auth-muted">(opsional)</span>
          </>
        }
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="081234567890"
        errorId="register-phone-error"
        errorMessage={errors.phone?.message}
        registration={register('phone')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-3">
        <PasswordField
          id="register-password"
          label="Kata sandi"
          placeholder="Min. 6 karakter"
          enterKeyHint="next"
          show={showPassword}
          onToggleShow={() => setShowPassword((prev) => !prev)}
          showLabel="Tampilkan kata sandi"
          hideLabel="Sembunyikan kata sandi"
          errorId="register-password-error"
          hintId="register-password-hint"
          errorMessage={errors.password?.message}
          hint={<PasswordLengthHint hasMinLength={hasMinLength} />}
          registration={register('password')}
        />

        <PasswordField
          id="register-confirm-password"
          label="Ulangi sandi"
          placeholder="Ulangi kata sandi"
          enterKeyHint="done"
          show={showConfirmPassword}
          onToggleShow={() => setShowConfirmPassword((prev) => !prev)}
          showLabel="Tampilkan konfirmasi kata sandi"
          hideLabel="Sembunyikan konfirmasi kata sandi"
          errorId="register-confirm-error"
          hintId="register-confirm-hint"
          errorMessage={errors.confirmPassword?.message}
          hint={
            <PasswordConfirmHint
              confirmLength={confirmValue.length}
              passwordsMatch={passwordsMatch}
            />
          }
          registration={register('confirmPassword')}
        />
      </div>

      <div className="pt-2 lg:pt-1.5">
        <button
          type="submit"
          disabled={isLoading}
          className="auth-btn-primary w-full h-12 lg:h-11 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-65 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Mendaftarkan...</span>
            </>
          ) : (
            <span>Buat akun</span>
          )}
        </button>
      </div>
    </form>
  );
}
