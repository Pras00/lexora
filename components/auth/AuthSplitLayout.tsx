import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Clock } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { LexoraLogo } from '@/components/shared/LexoraLogo';
import { AuthMemberCardPreview } from './AuthMemberCardPreview';

export type AuthShowcaseVariant = 'login' | 'register' | 'forgot';

interface AuthSplitLayoutProps {
  children: React.ReactNode;
  variant: AuthShowcaseVariant;
  title: string;
  subtitle: string;
  footerText?: string;
  footerLinkText?: string;
  footerLinkHref?: string;
}

const curatedBooks = [
  {
    title: 'Laut Bercerita',
    cover: '/covers/laut-bercerita.jpg',
    shelf: 'Rak D-08',
  },
  {
    title: 'Laskar Pelangi',
    cover: '/landing/covers/laskar-pelangi.jpg',
    shelf: 'Rak C-04',
  },
  {
    title: 'Bumi Manusia',
    cover: '/covers/bumi-manusia.jpg',
    shelf: 'Rak C-01',
  },
];

const SHOWCASE_COPY: Record<
  AuthShowcaseVariant,
  {
    mobileLine: string;
    heading: string;
    description: string;
  }
> = {
  login: {
    mobileLine: '500+ koleksi fisik · Ambil di loket via QR',
    heading: 'Ruang baca yang tenang, siap menyambut Anda kembali.',
    description:
      'Cek ketersediaan 500+ koleksi fisik di rak, reservasi mandiri, lalu ambil langsung di loket sirkulasi dengan kode QR.',
  },
  register: {
    mobileLine: 'Gratis Rp 0 · Kuota 5 buku hingga 14 hari',
    heading: 'Satu kartu anggota digital untuk 500+ koleksi fisik.',
    description:
      'Pendaftaran kurang dari satu menit dan langsung aktif. Tanpa formulir kertas, siap meminjam buku hari ini.',
  },
  forgot: {
    mobileLine: 'Loket sirkulasi: Senin–Jumat, 08.00–16.30 WIB',
    heading: 'Akses akun Anda tetap aman dan mudah dipulihkan.',
    description:
      'Pustakawan di loket sirkulasi siap membantu apabila Anda memerlukan verifikasi ulang akses kartu anggota.',
  },
};

export function AuthSplitLayout({
  children,
  variant,
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLinkHref,
}: Readonly<AuthSplitLayoutProps>) {
  const copy = SHOWCASE_COPY[variant];
  const formWidthClass = variant === 'register' ? 'max-w-[440px]' : 'max-w-[400px]';

  return (
    <div className="auth-root min-h-dvh w-full flex flex-col lg:grid lg:grid-cols-12">
      {/* ── Solid Brand Cobalt Panel (Compact Strip on Mobile/Tablet, Full-Height Sticky on Desktop) ── */}
      <aside
        aria-label="Tentang Lexora"
        className="auth-showcase relative lg:sticky lg:top-0 lg:h-dvh lg:col-span-6 xl:col-span-7 w-full shrink-0 border-b lg:border-b-0 lg:border-r flex flex-col justify-between px-5 py-4 sm:px-6 sm:py-5 md:px-8 md:py-6 lg:p-9 xl:p-12"
      >
        {/* Top Bar: Brand Mark + (Mobile/Tablet Controls) */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="Kembali ke beranda Lexora"
            className="group inline-flex items-center min-h-11 pr-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-gold"
          >
            <LexoraLogo size="sm" variant="inverted" className="lg:hidden" />
            <LexoraLogo size="md" variant="inverted" className="hidden lg:inline-flex" />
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
        <div className="lg:hidden mt-3 sm:mt-4 min-w-0">
          <p className="md:hidden text-xs font-medium text-white/85 truncate">
            {copy.mobileLine}
          </p>
          <p className="hidden md:block font-land-display text-2xl font-bold leading-tight tracking-tight text-white max-w-xl">
            {copy.heading}
          </p>
        </div>

        {/* Desktop Focal Showcase (Clean, Zero Busy Background) */}
        <div className="hidden lg:flex flex-col justify-center my-auto py-6 space-y-6 xl:space-y-8 max-w-xl">
          <div className="space-y-2.5">
            <h2 className="font-land-display text-3xl xl:text-4xl font-bold tracking-tight leading-[1.08] text-white">
              {copy.heading}
            </h2>
            <p className="text-sm xl:text-[15px] text-white/78 leading-relaxed max-w-md">
              {copy.description}
            </p>
          </div>

          {variant === 'login' && (
            <div className="flex items-end gap-4 xl:gap-5 pt-1">
              {curatedBooks.map((book) => (
                <div key={book.title} className="w-24 xl:w-28 shrink-0 group/book">
                  <div className="relative aspect-2/3 w-full rounded-lg overflow-hidden bg-lib-ink shadow-xl ring-1 ring-white/12 transition-transform duration-200 group-hover/book:-translate-y-1">
                    <Image
                      src={book.cover}
                      alt={book.title}
                      fill
                      sizes="(min-width: 1280px) 112px, 96px"
                      className="object-cover"
                    />
                    <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-white truncate">
                    {book.title}
                  </p>
                  <p className="text-[11px] text-white/68 truncate">
                    {book.shelf}
                  </p>
                </div>
              ))}
            </div>
          )}

          {variant === 'register' && (
            <div className="space-y-4">
              <AuthMemberCardPreview />
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs text-white/80">
                <span>
                  <strong className="text-white font-semibold">Rp 0</strong> biaya pendaftaran
                </span>
                <span>
                  <strong className="text-white font-semibold">5 buku</strong> · 14 hari
                </span>
                <span>
                  Ambil via <strong className="text-white font-semibold">QR Pass</strong>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Hairline Footer */}
        <div className="hidden lg:flex pt-4 border-t border-white/15 items-center justify-between gap-4 text-xs text-white/75">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-lib-gold shrink-0" aria-hidden="true" />
            <span>Loket sirkulasi: Senin–Jumat, 08.00–16.30 WIB</span>
          </span>
          <span className="shrink-0">© 2026 Lexora</span>
        </div>
      </aside>

      {/* ── Right Form Surface (Operate Mode) ── */}
      <main className="lg:col-span-6 xl:col-span-5 flex-1 flex flex-col justify-between px-5 sm:px-8 lg:px-10 xl:px-14 py-6 sm:py-7 lg:py-5">
        {/* Integrated Desktop Top Bar */}
        <div className="hidden lg:flex items-center justify-between gap-4 shrink-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 h-10 px-2 -ml-2 rounded-lg text-sm font-medium auth-muted hover:text-lib-ink dark:hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt dark:focus-visible:ring-indigo-400"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
          <ThemeToggle className="w-10 h-10 auth-panel-surface shadow-none" />
        </div>

        {/* Form Column */}
        <div className={`w-full ${formWidthClass} mx-auto my-auto py-1 sm:py-2`}>
          <header className="mb-4 sm:mb-5">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight leading-tight">
              {title}
            </h1>
            <p className="text-sm auth-muted mt-1 leading-relaxed">
              {subtitle}
            </p>
          </header>

          {children}

          {footerText && footerLinkText && footerLinkHref && (
            <footer className="mt-4 sm:mt-5 pt-4 border-t auth-rule text-center text-sm auth-muted">
              <span>{footerText}</span>{' '}
              <Link
                href={footerLinkHref}
                className="font-semibold auth-accent-link hover:underline inline-block py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt dark:focus-visible:ring-indigo-400 rounded"
              >
                {footerLinkText}
              </Link>
            </footer>
          )}
        </div>

        {/* Minimal Balanced Bottom Spacer */}
        <div className="h-1 lg:h-3 shrink-0" aria-hidden="true" />
      </main>
    </div>
  );
}
