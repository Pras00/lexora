'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, QrCode, ShieldCheck, Sparkles } from 'lucide-react';
import { AuthBookWall } from './AuthBookWall';
import { AuthMemberCardPreview } from './AuthMemberCardPreview';

export type AuthShowcaseVariant = 'login' | 'register' | 'forgot';

interface AuthShowcasePanelProps {
  readonly variant: AuthShowcaseVariant;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const LOGIN_STATS = [
  { value: '500+', label: 'Koleksi fisik' },
  { value: 'QR Pass', label: 'Ambil di loket' },
  { value: '14 hari', label: 'Masa pinjam' },
] as const;

const REGISTER_PERKS = [
  { icon: Sparkles, title: 'Gratis Rp 0', detail: 'Tanpa biaya kartu' },
  { icon: BookOpen, title: 'Kuota 5 buku', detail: 'Pinjam hingga 14 hari' },
  { icon: QrCode, title: 'QR Pickup Pass', detail: 'Tanpa antre formulir' },
] as const;

const RECOVERY_STEPS = [
  { step: '01', text: 'Kunjungi loket sirkulasi perpustakaan Lexora.' },
  { step: '02', text: 'Tunjukkan kartu identitas atau nomor anggota Anda.' },
  { step: '03', text: 'Pustakawan membantu mereset akses akun dengan aman.' },
] as const;

function LoginShowcase() {
  return (
    <div className="relative h-full w-full flex flex-col justify-center">
      <div className="relative z-10 max-w-sm xl:max-w-[400px] space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lib-gold">
          Perpustakaan Fisik Digital
        </p>

        <h2 className="font-land-display text-3xl xl:text-[42px] font-bold tracking-tight leading-[1.06] text-white">
          Ruang baca yang tenang, siap menyambut Anda kembali.
        </h2>

        <p className="text-sm xl:text-[15px] text-white/80 leading-relaxed max-w-xs xl:max-w-sm">
          Cek stok rak secara langsung, reservasi mandiri dari mana saja, lalu ambil buku dengan kode QR di loket.
        </p>

        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/15">
          {LOGIN_STATS.map((stat) => (
            <div key={stat.label} className="space-y-0.5">
              <p className="text-base xl:text-lg font-bold text-white leading-tight">
                {stat.value}
              </p>
              <p className="text-[11px] xl:text-xs text-white/68 leading-tight">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegisterShowcase() {
  return (
    <div className="auth-register-stack relative z-10 w-full flex flex-col justify-center gap-5 xl:gap-6">
      <div className="space-y-2 max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lib-gold">
          Keanggotaan Digital
        </p>
        <h2 className="font-land-display text-3xl xl:text-[38px] font-bold tracking-tight leading-[1.06] text-white">
          Satu kartu anggota digital untuk 500+ koleksi fisik.
        </h2>
        <p className="text-sm xl:text-[15px] text-white/78 leading-relaxed max-w-lg">
          Daftar kurang dari satu menit dan akun langsung aktif tanpa formulir kertas.
        </p>
      </div>

      <AuthMemberCardPreview />

      <div className="grid grid-cols-3 gap-3 pt-3.5 border-t border-white/15 max-w-2xl">
        {REGISTER_PERKS.map((perk) => {
          const Icon = perk.icon;
          return (
            <div key={perk.title} className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/14 flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4 text-lib-gold" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs xl:text-sm font-semibold text-white leading-tight">
                  {perk.title}
                </p>
                <p className="text-[11px] text-white/68 leading-tight mt-0.5">
                  {perk.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ForgotShowcase() {
  return (
    <div className="relative z-10 w-full max-w-md space-y-6">
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lib-gold inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Pemulihan Akun</span>
        </p>
        <h2 className="font-land-display text-3xl xl:text-[40px] font-bold tracking-tight leading-[1.08] text-white">
          Akses akun Anda tetap aman dan mudah dipulihkan.
        </h2>
        <p className="text-sm xl:text-[15px] text-white/78 leading-relaxed">
          Untuk melindungi data anggota, verifikasi ulang dilakukan langsung oleh pustakawan di loket sirkulasi.
        </p>
      </div>

      <div className="rounded-2xl bg-white/8 border border-white/14 p-5 space-y-3.5 backdrop-blur-xs">
        {RECOVERY_STEPS.map((item) => (
          <div key={item.step} className="flex items-start gap-3">
            <span className="lib-index-label text-xs font-bold text-lib-gold bg-white/10 rounded-md px-2 py-1 shrink-0">
              {item.step}
            </span>
            <p className="text-sm text-white/88 leading-snug pt-0.5">
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuthShowcasePanel({ variant }: Readonly<AuthShowcasePanelProps>) {
  return (
    <>
      {/* Background Living Book Wall (Penuh pada login, redup ambient pada forgot) */}
      <AnimatePresence initial={false}>
        {variant === 'login' && (
          <motion.div
            key="wall-login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
            className="hidden lg:block"
          >
            <AuthBookWall />
            <div
              aria-hidden="true"
              className="auth-showcase-scrim pointer-events-none absolute inset-0"
            />
          </motion.div>
        )}
        {variant === 'forgot' && (
          <motion.div
            key="wall-forgot"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
            className="hidden lg:block"
          >
            <AuthBookWall ambient />
            <div
              aria-hidden="true"
              className="auth-showcase-scrim pointer-events-none absolute inset-0"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Focal Copy & Artifact */}
      <div className="hidden lg:flex relative z-10 flex-1 items-center my-auto py-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={variant}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            className="w-full"
          >
            {variant === 'login' && <LoginShowcase />}
            {variant === 'register' && <RegisterShowcase />}
            {variant === 'forgot' && <ForgotShowcase />}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
