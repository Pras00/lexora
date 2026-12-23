'use client';

import { useState, type SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import { User, KeyRound, Lock } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { updateProfile, updatePassword } from '@/app/actions/profile';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import { formatDate } from '@/lib/utils';
import type { Profile } from '@/types';

interface ProfileClientProps {
  readonly userEmail: string;
  readonly initialProfile: Profile | null;
}

type FeedbackState = { type: 'success' | 'error'; text: string } | null;

export function ProfileClient({
  userEmail,
  initialProfile,
}: Readonly<ProfileClientProps>) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialProfile?.full_name || '');
  const [phone, setPhone] = useState(initialProfile?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isLoadingPassword, setIsLoadingPassword] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<FeedbackState>(null);
  const [passwordFeedback, setPasswordFeedback] = useState<FeedbackState>(null);

  const handleUpdateProfile = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!initialProfile) {
      setProfileFeedback({
        type: 'error',
        text: 'Data profil tidak tersedia. Silakan muat ulang halaman.',
      });
      return;
    }
    if (fullName.trim().length < 2) {
      setProfileFeedback({
        type: 'error',
        text: 'Nama lengkap minimal 2 karakter.',
      });
      return;
    }

    setIsLoadingProfile(true);
    setProfileFeedback(null);

    try {
      const res = await updateProfile(fullName, phone || null);
      if (!res.success) {
        setProfileFeedback({
          type: 'error',
          text: res.error || 'Gagal memperbarui profil.',
        });
        return;
      }

      router.refresh();
      setProfileFeedback({
        type: 'success',
        text: 'Data profil berhasil diperbarui.',
      });
    } catch {
      setProfileFeedback({
        type: 'error',
        text: 'Gagal memperbarui profil. Silakan coba lagi.',
      });
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!currentPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Masukkan kata sandi Anda saat ini terlebih dahulu.',
      });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({
        type: 'error',
        text: 'Kata sandi baru minimal 6 karakter.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Konfirmasi kata sandi baru tidak cocok.',
      });
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.',
      });
      return;
    }

    setIsLoadingPassword(true);

    try {
      const res = await updatePassword(currentPassword, newPassword);
      if (!res.success) {
        setPasswordFeedback({
          type: 'error',
          text: res.error || 'Gagal mengubah kata sandi.',
        });
        return;
      }

      setPasswordFeedback({
        type: 'success',
        text: 'Kata sandi akun Anda berhasil diperbarui.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setPasswordFeedback({
        type: 'error',
        text: 'Gagal mengubah kata sandi. Silakan coba lagi.',
      });
    } finally {
      setIsLoadingPassword(false);
    }
  };

  const isAdmin = initialProfile?.role === 'admin';
  const isSuspended =
    initialProfile?.status === 'suspended' &&
    (!initialProfile.suspended_until ||
      new Date(initialProfile.suspended_until) > new Date());

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title={isAdmin ? 'Profil Pustakawan' : 'Profil Saya'}
        description={
          isAdmin
            ? 'Kelola informasi akun pustakawan dan keamanan kata sandi Anda.'
            : 'Kelola informasi identitas kartu perpustakaan dan keamanan akun Anda.'
        }
      />

      {isSuspended && (
        <AlertBanner
          type="warning"
          message={`Akun Anda sedang ditangguhkan sementara${initialProfile?.suspended_until ? ` hingga ${formatDate(initialProfile.suspended_until)}` : ''} karena mencapai batas pelanggaran tidak mengambil buku (no-show).`}
        />
      )}

      {/* Kartu Identitas */}
      <section
        aria-labelledby="identity-summary-heading"
        className="p-5 sm:p-6 rounded-2xl border border-border bg-surface shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <UserAvatar name={fullName || 'L'} size="lg" />
            <div className="min-w-0">
              <h2
                id="identity-summary-heading"
                className="font-bold text-base text-foreground truncate"
              >
                {fullName || (isAdmin ? 'Pustakawan' : 'Anggota')}
              </h2>
              <p className="text-xs text-muted truncate">{userEmail}</p>
              {!isAdmin && (
                <p className="text-xs text-primary dark:text-indigo-300 font-semibold mt-1 tabular-nums">
                  No. Anggota: {initialProfile?.member_number || '-'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div>
              <p className="text-xs text-muted font-medium mb-1">Status Akun</p>
              <StatusBadge status={initialProfile?.status || 'active'} />
            </div>
            {!isAdmin && (
              <div className="pl-4 border-l border-border">
                <p
                  className="text-xs text-muted font-medium"
                  title={`Batas tidak mengambil buku yang telah disetujui sebelum ditangguhkan ${CIRCULATION_RULES.SUSPENSION_DAYS} hari`}
                >
                  Tidak Diambil
                </p>
                <p className="text-xs font-bold text-foreground mt-1 tabular-nums">
                  {initialProfile?.no_show_count || 0} /{' '}
                  {CIRCULATION_RULES.MAX_NO_SHOW_BEFORE_SUSPEND} kali
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Form Biodata */}
        <form
          onSubmit={handleUpdateProfile}
          noValidate
          className="flex flex-col p-5 sm:p-6 rounded-2xl border border-border bg-surface space-y-4 shadow-xs"
        >
          <h2 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <User className="w-4 h-4 text-primary dark:text-indigo-300" aria-hidden="true" />
            <span>Informasi Identitas</span>
          </h2>

          {profileFeedback && (
            <AlertBanner type={profileFeedback.type} message={profileFeedback.text} />
          )}

          <div>
            <label
              htmlFor="profile-full-name"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Nama Lengkap
            </label>
            <input
              id="profile-full-name"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Nomor Telepon
            </label>
            <input
              id="profile-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              enterKeyHint="done"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081234567890"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Alamat Email (Akun)
            </label>
            <div className="relative">
              <input
                id="profile-email"
                type="email"
                disabled
                aria-describedby="profile-email-note"
                value={userEmail}
                className="w-full h-11 pl-3.5 pr-10 text-base sm:text-sm rounded-xl border border-border bg-surface-secondary text-muted cursor-not-allowed"
              />
              <Lock
                className="w-4 h-4 text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
            <p id="profile-email-note" className="text-xs text-muted mt-1">
              Email akun bersifat tetap dan digunakan untuk masuk ke Lexora.
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoadingProfile}
            className="w-full min-h-11 mt-auto px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isLoadingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>

        {/* Form Ganti Password */}
        <form
          onSubmit={handleUpdatePassword}
          noValidate
          className="flex flex-col p-5 sm:p-6 rounded-2xl border border-border bg-surface space-y-4 shadow-xs"
        >
          <h2 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-primary dark:text-indigo-300" aria-hidden="true" />
            <span>Ubah Kata Sandi</span>
          </h2>

          {passwordFeedback && (
            <AlertBanner
              type={passwordFeedback.type}
              message={passwordFeedback.text}
            />
          )}

          <div>
            <label
              htmlFor="profile-current-password"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Kata Sandi Saat Ini
            </label>
            <input
              id="profile-current-password"
              type="password"
              autoComplete="current-password"
              enterKeyHint="next"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan kata sandi saat ini"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="profile-new-password"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Kata Sandi Baru
            </label>
            <input
              id="profile-new-password"
              type="password"
              autoComplete="new-password"
              enterKeyHint="next"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="profile-confirm-password"
              className="block text-xs font-medium text-foreground mb-1.5"
            >
              Ulangi Kata Sandi Baru
            </label>
            <input
              id="profile-confirm-password"
              type="password"
              autoComplete="new-password"
              enterKeyHint="done"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang kata sandi baru"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            disabled={isLoadingPassword || !currentPassword || !newPassword}
            className="w-full min-h-11 mt-auto px-4 py-2.5 rounded-xl border border-border-strong bg-surface-secondary/70 hover:bg-surface-secondary text-foreground text-sm font-semibold transition-colors disabled:opacity-60 disabled:text-muted cursor-pointer disabled:cursor-not-allowed"
          >
            {isLoadingPassword ? 'Memproses...' : 'Perbarui Kata Sandi'}
          </button>
        </form>
      </div>
    </div>
  );
}
