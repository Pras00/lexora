'use client';

import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import Link from 'next/link';
import QRCode from 'react-qr-code';
import { ArrowRight, BookOpen } from 'lucide-react';
import { LexoraMark } from '@/components/shared/LexoraLogo';
import { useStage } from '@/lib/hooks/use-stage';
import type { ChoreographyResult } from '@/lib/scroll/engine';

interface MembershipCloseSectionProps {
  isAuthenticated: boolean;
  userRole: string;
}

const staticChoreography = (): ChoreographyResult => ({});

export function MembershipCloseSection({
  isAuthenticated,
  userRole,
}: Readonly<MembershipCloseSectionProps>) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const sectionRef = useStage<HTMLElement>({
    id: 'close',
    surface: 'light',
    choreography: staticChoreography,
  });

  const handleCardPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = nx * 14;
    const rotX = -ny * 12;
    el.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(1.02)`;
  };

  const handleCardPointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
  };

  const dashboardHref =
    userRole === 'admin' ? '/admin/dashboard' : '/dashboard';

  return (
    <div className="relative z-30">
      {/* Act 5 — Warm Book Paper Editorial Invitation + 3D Tilting Library Card */}
      <section
        ref={sectionRef}
        id="section-close"
        className="bg-lib-paper text-lib-ink pt-24 pb-16 sm:pt-28 sm:pb-24 px-5 sm:px-8 border-t border-lib-line"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Invitation */}
          <div className="lg:col-span-7">
            <span className="lib-index-label text-xs font-bold text-lib-vermilion">
              04 / KEANGGOTAAN LEXORA
            </span>
            <h2 className="lib-display-act text-lib-ink mt-2">
              Satu kartu anggota digital, ratusan buku fisik menantimu.
            </h2>
            <p className="text-sm sm:text-base text-lib-muted leading-relaxed mt-4 max-w-xl">
              Pendaftaran akun hanya butuh kurang dari satu menit. Begitu aktif, kamu langsung bisa melihat stok rak perpustakaan dan mereservasi bacaan pertamamu hari ini.
            </p>

            {/* Swiss Hairline Fact List */}
            <div className="mt-7 divide-y divide-lib-line border-y border-lib-line max-w-xl">
              <div className="py-3 flex items-center justify-between gap-4 text-sm">
                <span className="font-semibold text-lib-ink">
                  Biaya pendaftaran & reservasi
                </span>
                <span className="lib-index-label font-bold text-lib-sage">
                  GRATIS · RP 0
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4 text-sm">
                <span className="font-semibold text-lib-ink">
                  Kuota & durasi peminjaman
                </span>
                <span className="lib-index-label font-bold text-lib-ink tabular">
                  5 BUKU · 14 HARI
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4 text-sm">
                <span className="font-semibold text-lib-ink">
                  Pengambilan di loket sirkulasi
                </span>
                <span className="lib-index-label font-bold text-lib-cobalt">
                  QR PICKUP PASS
                </span>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href={isAuthenticated ? dashboardHref : '/register'}
                className="h-12 px-7 inline-flex items-center justify-center gap-2.5 rounded-full bg-lib-ink text-lib-paper text-sm sm:text-base font-bold hover:bg-lib-cobalt transition-colors active:scale-95"
              >
                <span>
                  {isAuthenticated
                    ? 'Buka Dashboard Saya'
                    : 'Daftar Gratis Sekarang'}
                </span>
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full border-2 border-lib-gold"
                />
              </Link>

              {isAuthenticated ? (
                <Link
                  href="/catalog"
                  className="h-12 px-7 inline-flex items-center justify-center gap-2 rounded-full border border-lib-ink text-lib-ink text-sm sm:text-base font-bold hover:bg-lib-stone transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-lib-cobalt" />
                  <span>Jelajahi Katalog</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="h-12 px-7 inline-flex items-center justify-center gap-2 rounded-full border border-lib-ink text-lib-ink text-sm sm:text-base font-bold hover:bg-lib-stone transition-colors"
                >
                  <span>Sudah Punya Akun? Masuk</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>

          {/* Right Focal Artifact: Interactive 3D Pointer-Tilting Physical Library Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div
              onPointerMove={handleCardPointerMove}
              onPointerLeave={handleCardPointerLeave}
              className="w-full max-w-sm py-2"
            >
              <div
                ref={cardRef}
                className="relative rounded-3xl bg-lib-ink text-lib-paper p-6 shadow-2xl border border-white/10 transition-transform duration-200 ease-out will-change-transform overflow-hidden"
              >
                {/* Gold Bookmark Notch at top-right */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-7 w-5 h-9 bg-lib-gold rounded-b-sm"
                />

                <div className="flex items-center gap-3 pb-4 border-b border-lib-line-dark">
                  <LexoraMark variant="inverted" className="w-9 h-9" />
                  <div>
                    <p className="text-sm font-extrabold tracking-tight text-lib-paper">
                      KARTU ANGGOTA LEXORA
                    </p>
                    <p className="lib-index-label text-xs text-lib-paper/65">
                      PERPUSTAKAAN SIRKULASI FISIK
                    </p>
                  </div>
                </div>

                <div className="my-5 flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-white p-2 shrink-0">
                    <QRCode
                      value="LEXORA-MEMBER-2026-0412"
                      size={64}
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="lib-index-label text-xs text-lib-gold font-bold">
                      NO. ANGGOTA
                    </p>
                    <p className="lib-index-label text-base font-bold text-white tracking-wider">
                      LX-2026-0412
                    </p>
                    <p className="text-xs text-lib-paper/75">
                      Akses Penuh · 500+ Koleksi Fisik
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-lib-line-dark flex items-center justify-between text-xs text-lib-paper/70">
                  <span>Gerakkan kursor di atas kartu</span>
                  <span className="lib-index-label font-bold text-lib-gold">
                    AKTIF
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Library Ink Editorial Footer + Giant Edge-to-Edge Masthead */}
      <footer className="bg-lib-ink text-lib-paper pt-12 pb-6 px-5 sm:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-10 border-b border-white/20 text-xs sm:text-sm">
            <div>
              <p className="lib-index-label text-xs font-bold text-lib-gold">
                LOKET SIRKULASI
              </p>
              <p className="mt-2 text-white/85">
                Senin – Jumat · 08.00 – 16.30 WIB
              </p>
              <p className="text-white/65 mt-0.5">
                Pengambilan & pengembalian buku fisik via QR Pass.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <p className="lib-index-label text-xs font-bold text-lib-gold mb-1">
                AKSES CEPAT
              </p>
              <Link
                href={isAuthenticated ? '/catalog' : '/register'}
                className="text-white/85 hover:text-white transition-colors w-fit"
              >
                Katalog Koleksi Buku
              </Link>
              <Link href="/register" className="text-white/85 hover:text-white transition-colors w-fit">
                Daftar Anggota Baru
              </Link>
              <Link href="/login" className="text-white/85 hover:text-white transition-colors w-fit">
                Masuk ke Akun
              </Link>
            </div>

            <div className="md:text-right flex flex-col md:items-end justify-between">
              <p className="text-white/85 max-w-xs">
                Membaca buku fisik seharusnya semudah membuka halaman pertama.
              </p>
              <p className="lib-index-label text-xs text-white/60 mt-4">
                © 2026 LEXORA LIBRARY
              </p>
            </div>
          </div>

          {/* Colossal Edge-to-Edge Editorial Magazine Masthead */}
          <div className="pt-6 select-none text-center">
            <p className="lib-masthead text-lib-paper leading-none">
              Lexora<span className="text-lib-gold">.</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
