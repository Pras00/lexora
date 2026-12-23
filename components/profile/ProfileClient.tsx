'use client';

import { useState, type SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import { User, KeyRound } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { AlertBanner } from '@/components/shared/AlertBanner';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { updateProfile, updatePassword } from '@/app/actions/profile';
import { CIRCULATION_RULES } from '@/lib/constants/circulation';
import type { Profile } from '@/types';

interface ProfileClientProps {
  readonly userEmail: string;
  readonly initialProfile: Profile | null;
}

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
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleUpdateProfile = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!initialProfile) return;

    setIsLoadingProfile(true);
    setMessage(null);

    try {
      const res = await updateProfile(fullName, phone || null);
      if (!res.success) {
        setMessage({
          type: 'error',
          text: res.error || 'Gagal memperbarui profil.',
        });
        return;
      }

      router.refresh();
      setMessage({ type: 'success', text: 'Data profil berhasil diperbarui.' });
    } catch {
      setMessage({ type: 'error', text: 'Gagal memperbarui profil.' });
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentPassword) {
      setMessage({
        type: 'error',
        text: 'Masukkan kata sandi Anda saat ini terlebih dahulu.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({
        type: 'error',
        text: 'Konfirmasi kata sandi baru tidak cocok.',
      });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Kata sandi baru minimal 6 karakter.' });
      return;
    }

    setIsLoadingPassword(true);
    setMessage(null);

    try {
      const res = await updatePassword(currentPassword, newPassword);
      if (!res.success) {
        setMessage({
          type: 'error',
          text: res.error || 'Gagal mengubah kata sandi.',
        });
        return;
      }

      setMessage({
        type: 'success',
        text: 'Kata sandi akun Anda berhasil diganti.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setMessage({ type: 'error', text: 'Gagal mengubah kata sandi.' });
    } finally {
      setIsLoadingPassword(false);
    }
  };

  const isAdmin = initialProfile?.role === 'admin';

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title={isAdmin ? 'Profil Pustakawan' : 'Pengaturan Profil Akun'}
        description={
          isAdmin
            ? 'Kelola informasi akun pustakawan dan keamanan kata sandi Anda.'
            : 'Kelola informasi identitas kartu perpustakaan dan keamanan akun Anda.'
        }
      />

      {message && <AlertBanner type={message.type} message={message.text} />}

      {/* Kartu Identitas */}
      <div className="p-6 rounded-2xl border border-border bg-surface shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <UserAvatar name={fullName || 'L'} size="lg" />
            <div>
              <h3 className="font-bold text-base text-foreground">
                {fullName || (isAdmin ? 'Pustakawan' : 'Anggota')}
              </h3>
              <p className="text-xs text-muted">{userEmail}</p>
              {!isAdmin && (
                <p className="text-xs text-primary dark:text-accent font-semibold mt-1 tabular-nums">
                  No. Anggota: {initialProfile?.member_number || '-'}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div>
              <p className="text-xs text-muted font-medium mb-0.5">Status Akun</p>
              <StatusBadge status={initialProfile?.status || 'active'} />
            </div>
            {!isAdmin && (
              <div className="pl-3 border-l border-border">
                <p className="text-xs text-muted font-medium">No-Show</p>
                <p className="text-xs font-bold text-foreground mt-0.5 tabular-nums">
                  {initialProfile?.no_show_count || 0} /{' '}
                  {CIRCULATION_RULES.MAX_NO_SHOW_BEFORE_SUSPEND} kali
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form Biodata */}
        <form
          onSubmit={handleUpdateProfile}
          noValidate
          className="p-6 rounded-2xl border border-border bg-surface space-y-4 shadow-xs"
        >
          <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <User className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Informasi Identitas</span>
          </h4>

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
            <input
              id="profile-email"
              type="email"
              disabled
              value={userEmail}
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface-secondary text-muted cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={isLoadingProfile}
            className="w-full h-11 mt-2 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isLoadingProfile ? 'Menyimpan...' : 'Simpan Perubahan Data'}
          </button>
        </form>

        {/* Form Ganti Password */}
        <form
          onSubmit={handleUpdatePassword}
          noValidate
          className="p-6 rounded-2xl border border-border bg-surface space-y-4 shadow-xs"
        >
          <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Ubah Kata Sandi</span>
          </h4>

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
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="profile-confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className="w-full h-11 px-3.5 text-base sm:text-sm rounded-xl border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            disabled={isLoadingPassword || !currentPassword || !newPassword}
            className="w-full h-11 mt-2 px-4 rounded-xl border border-border hover:bg-surface-secondary text-foreground text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isLoadingPassword ? 'Memproses...' : 'Perbarui Kata Sandi'}
          </button>
        </form>
      </div>
    </div>
  );
}
