'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { LexoraLogo } from '@/components/shared/LexoraLogo';
import {
  AuthShowcasePanel,
  type AuthShowcaseVariant,
} from './AuthShowcasePanel';
import { AuthTabSwitcher } from './AuthTabSwitcher';

interface AuthShellProps {
  readonly children: ReactNode;
}

const MOBILE_COPY: Record<
  AuthShowcaseVariant,
  { line: string; heading: string }
> = {
  login: {
    line: '500+ koleksi fisik · Ambil di loket via QR',
    heading: 'Ruang baca yang tenang, siap menyambut Anda kembali.',
  },
  register: {
    line: 'Gratis Rp 0 · Kuota 5 buku hingga 14 hari',
    heading: 'Satu kartu anggota digital untuk 500+ koleksi fisik.',
  },
  forgot: {
    line: 'Loket sirkulasi: Senin–Jumat, 08.00–16.30 WIB',
    heading: 'Akses akun Anda tetap aman dan mudah dipulihkan.',
  },
};

function resolveVariant(pathname: string): AuthShowcaseVariant {
  if (pathname.startsWith('/register')) return 'register';
  if (pathname.startsWith('/forgot-password')) return 'forgot';
  return 'login';
}

export function AuthShell({ children }: Readonly<AuthShellProps>) {
  const pathname = usePathname();
  const variant = resolveVariant(pathname);
  const mobileCopy = MOBILE_COPY[variant];
  const formWidthClass =
    variant === 'register' ? 'max-w-[440px]' : 'max-w-[404px]';

  return (
    <div className="auth-root min-h-dvh lg:h-dvh lg:overflow-hidden w-full flex flex-col lg:grid lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)]">
      {/* ── Left Showcase Panel (Persistent, Never Remounts on Auth Route Change) ── */}
      <aside
        aria-label="Tentang Lexora"
        className="auth-showcase auth-showcase-inner relative overflow-hidden lg:sticky lg:top-0 lg:h-dvh w-full shrink-0 border-b lg:border-b-0 lg:border-r flex flex-col justify-between px-5 py-4 sm:px-6 sm:py-5 md:px-8 md:py-6 lg:px-9 lg:py-7 xl:px-12 xl:py-10"
      >
        {/* Top Bar: Brand Mark + Mobile/Tablet Controls */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="Kembali ke beranda Lexora"
            className="group inline-flex items-center min-h-11 pr-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-gold"
          >
            <LexoraLogo size="sm" variant="inverted" className="lg:hidden" />
            <LexoraLogo
              size="md"
              variant="inverted"
              className="hidden lg:inline-flex"
            />
          </Link>

          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/"
              aria-label="Kembali ke beranda"
              className="inline-flex items-center justify-center gap-1.5 h-11 min-w-11 px-3 rounded-xl border border-white/20 bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-gold"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Beranda</span>
            </Link>
            <ThemeToggle className="w-11 h-11 border-white/20 bg-white/10 text-white hover:bg-white/20 shadow-none" />
          </div>
        </div>

        {/* Mobile/Tablet Context Copy */}
        <div className="relative z-10 lg:hidden mt-3 sm:mt-4 min-w-0">
          <p className="md:hidden text-xs font-medium text-white/85 truncate">
            {mobileCopy.line}
          </p>
          <p className="hidden md:block font-land-display text-2xl font-bold leading-tight tracking-tight text-white max-w-xl">
            {mobileCopy.heading}
          </p>
        </div>

        {/* Desktop Living Showcase */}
        <AuthShowcasePanel variant={variant} />

        {/* Bottom Scrim so footer text stays crisp over scrolling book covers */}
        <div
          aria-hidden="true"
          className="auth-showcase-bottom-scrim hidden lg:block pointer-events-none absolute inset-x-0 bottom-0 h-28 z-10"
        />

        {/* Desktop Footer */}
        <div className="auth-showcase-footer relative z-20 hidden lg:flex border-t border-white/15 items-center justify-between gap-4 text-xs text-white/85">
          <span className="inline-flex items-center gap-1.5">
            <Clock
              className="w-3.5 h-3.5 text-lib-gold shrink-0"
              aria-hidden="true"
            />
            <span>Loket sirkulasi: Senin–Jumat, 08.00–16.30 WIB</span>
          </span>
          <span className="shrink-0">© 2026 Lexora</span>
        </div>
      </aside>

      {/* ── Right Light-Smoke Form Surface ── */}
      <main className="flex-1 lg:h-dvh lg:overflow-y-auto flex flex-col justify-between px-5 sm:px-8 lg:px-10 xl:px-14 py-6 sm:py-7 lg:py-4">
        {/* Desktop Top Utility Bar */}
        <div className="hidden lg:flex items-center justify-between gap-4 shrink-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 h-9 px-2 -ml-2 rounded-lg text-sm font-medium auth-muted hover:text-lib-ink dark:hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt dark:focus-visible:ring-indigo-400"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
          <ThemeToggle className="w-9 h-9 auth-panel-surface shadow-none" />
        </div>

        {/* Form Column */}
        <div
          className={`w-full ${formWidthClass} mx-auto my-auto py-2 lg:py-1 transition-[max-width] duration-300 ease-out`}
        >
          {(variant === 'login' || variant === 'register') && (
            <AuthTabSwitcher activeTab={variant} />
          )}

          {children}
        </div>

        {/* Balanced Bottom Spacer */}
        <div className="h-1 lg:h-2 shrink-0" aria-hidden="true" />
      </main>
    </div>
  );
}
