'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, Bookmark, Play } from 'lucide-react';
import { LexoraMark } from '@/components/shared/LexoraLogo';
import { useStage } from '@/hooks/use-stage';
import { scrollEngine } from '@/lib/scroll/engine';
import { openingChoreography } from './choreography';
import type { ShelfBook } from '../types';

interface OpeningSectionProps {
  books: ShelfBook[];
  isAuthenticated: boolean;
  isTouring: boolean;
  onStartTour: () => void;
}

export function OpeningSection({
  isAuthenticated,
  isTouring,
  onStartTour,
}: OpeningSectionProps) {
  const [hudHidden, setHudHidden] = useState(false);
  const hudHiddenRef = useRef(false);

  const handleProgress = useCallback((p: number) => {
    const nextHidden = p > 0.2;
    if (nextHidden !== hudHiddenRef.current) {
      hudHiddenRef.current = nextHidden;
      setHudHidden(nextHidden);
    }
  }, []);

  const resolveSurface = useCallback(
    (p: number) => (p >= 0.78 ? 'dark' : 'light'),
    []
  );

  const sectionRef = useStage<HTMLElement>({
    id: 'opening',
    surface: 'light',
    surfaceResolver: resolveSurface,
    damping: 14,
    choreography: openingChoreography,
    onProgress: handleProgress,
  });

  return (
    <section
      ref={sectionRef}
      id="section-opening"
      className="runway-opening relative z-10 bg-lib-paper text-lib-ink"
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden pt-20 sm:pt-24 pb-5 sm:pb-7 flex flex-col justify-between">
        {/* Top Row (z-10): Giant Opening Headline */}
        <div
          className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 text-center select-none pointer-events-none"
          style={{ opacity: 'var(--op-type-o, 1)' }}
        >
          <h1 className="lib-display-giant text-lib-ink leading-none">
            <span
              className="inline-block will-change-transform"
              style={{
                transform: 'translate3d(var(--op-line1-x, 0vw), 0, 0)',
              }}
            >
              Buka dunia
            </span>
            <span className="lg:hidden block text-lib-cobalt mt-1">
              lewat buku.
            </span>
          </h1>
          <svg
            aria-hidden="true"
            viewBox="0 0 360 20"
            fill="none"
            className="mx-auto w-44 sm:w-64 lg:w-80 h-3 sm:h-4 mt-1 text-lib-gold pointer-events-none"
            preserveAspectRatio="none"
          >
            <path
              d="M6 14 C105 4, 240 3, 354 12"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Center Theatrical Stage (z-20): "lewat" — [ Center-Shifting 3D Multi-Page Book ] — "buku." */}
        <div className="opening-book-scene relative z-20 flex-1 max-w-7xl mx-auto w-full px-5 sm:px-8 flex items-center justify-center gap-6 lg:gap-10">
          {/* Curated Editorial Flank Notes (bloom gently on left & right while book is open!) */}
          <div
            aria-hidden="true"
            className="hidden xl:flex pointer-events-none absolute left-8 top-1/2 -translate-y-1/2 max-w-52 flex-col gap-2 will-change-transform"
            style={{
              opacity: 'var(--op-flank-o, 0)',
              transform: 'translate3d(0, var(--op-flank-y, 18px), 0)',
            }}
          >
            <span className="lib-index-label text-xs font-bold text-lib-vermilion">
              BAB PEMBUKA
            </span>
            <p className="text-sm font-bold text-lib-ink leading-snug">
              500+ buku fisik di rak nyata, siap kamu pinjam gratis.
            </p>
            <div className="w-12 h-0.5 bg-lib-gold rounded-full" />
          </div>

          <div
            aria-hidden="true"
            className="hidden xl:flex pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 max-w-52 flex-col items-end text-right gap-2 will-change-transform"
            style={{
              opacity: 'var(--op-flank-o, 0)',
              transform: 'translate3d(0, var(--op-flank-y, 18px), 0)',
            }}
          >
            <span className="lib-index-label text-xs font-bold text-lib-cobalt">
              MASUK KE RUANG BACA
            </span>
            <p className="text-sm font-bold text-lib-ink leading-snug">
              Terus gulir untuk melangkah masuk lewat gerbang buku ini →
            </p>
            <div className="w-12 h-0.5 bg-lib-cobalt rounded-full" />
          </div>

          {/* Left Flank Word (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:flex flex-1 justify-end select-none pointer-events-none will-change-transform"
            style={{
              opacity: 'var(--op-type-o, 1)',
              transform: 'translate3d(var(--op-line1-x, 0vw), 0, 0)',
            }}
          >
            <span className="lib-display-giant text-lib-cobalt">lewat</span>
          </div>

          {/* Center 3D Book Assembly (Shifts +50% right on open so double-page spread sits DEAD CENTER!) */}
          <div className="relative flex items-center justify-center shrink-0">
            <div
              aria-hidden="true"
              className="absolute w-56 h-56 sm:w-80 sm:h-80 rounded-full bg-lib-gold-soft pointer-events-none"
              style={{ opacity: 'var(--op-type-o, 1)' }}
            />

            <div className="opening-book-assembly">
              {/* Swallowtail Bookmark Ribbon */}
              <div
                aria-hidden="true"
                className="absolute -top-4 right-7 w-5 h-9 bg-lib-vermilion rounded-t-xs shadow-sm z-0"
              />

              {/* Right-Hand Base Page: Arched Storybook Window framing our HD Sunlit Reading Room! */}
              <div className="opening-book-pages p-3 sm:p-3.5 flex flex-col justify-between overflow-hidden border border-lib-line">
                <div className="flex items-center justify-between text-xs px-1 pb-1.5">
                  <span className="lib-index-label font-bold text-lib-vermilion">
                    HAL. 01
                  </span>
                  <span className="lib-index-label text-lib-muted">
                    RUANG BACA
                  </span>
                </div>

                {/* Arched Doorway Portal Preview of HD Sunlit Library */}
                <div className="relative flex-1 w-full rounded-t-full rounded-b-lg overflow-hidden border-2 border-lib-gold/60 shadow-inner bg-lib-ink">
                  <Image
                    src="/landing/lexora-reading-room.jpg"
                    alt="Pintu Masuk Ruang Baca Lexora"
                    fill
                    priority
                    sizes="320px"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2.5 bg-linear-to-t from-lib-ink/85 via-lib-ink/35 to-transparent text-center">
                    <p className="text-xs font-extrabold text-lib-paper leading-tight">
                      Masuk ke Ruang Baca
                    </p>
                  </div>
                </div>

                <p className="lib-index-label text-xs font-bold text-lib-cobalt text-center pt-1.5">
                  LEXORA LIBRARY
                </p>
              </div>

              {/* Staggered Turning Cream Paper Page 2 */}
              <div aria-hidden="true" className="opening-flip-page-2" />

              {/* Staggered Turning Cream Paper Page 1 */}
              <div aria-hidden="true" className="opening-flip-page-1" />

              {/* Hinged Front Hardcover (Royal Cobalt Linen Front + Rich Printed Cream Ex Libris Inside!) */}
              <div className="opening-book-cover">
                <div className="opening-book-cover-front p-3.5 sm:p-4 flex flex-col justify-between text-lib-paper shadow-2xl border border-white/20">
                  <div className="book-spine-sheen absolute inset-0 pointer-events-none" />

                  <div className="relative z-10 h-full rounded-lg border border-lib-gold/55 p-3 sm:p-3.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="lib-index-label text-xs font-bold text-lib-gold">
                        EDISI 2026
                      </span>
                      <span className="w-2 h-2 rounded-full bg-lib-gold" />
                    </div>

                    <div className="my-auto flex flex-col items-center text-center">
                      <LexoraMark
                        variant="inverted"
                        className="w-11 h-11 sm:w-13 sm:h-13 shadow-md"
                      />
                      <p className="lib-serif-face font-extrabold text-lib-paper text-2xl sm:text-3xl mt-2.5 leading-none tracking-tight">
                        Lexora<span className="text-lib-gold">.</span>
                      </p>
                      <p className="text-xs text-lib-paper/80 mt-1.5 font-medium leading-snug">
                        Pintu Masuk Perpustakaan Fisik
                      </p>
                    </div>

                    <div className="pt-2 border-t border-lib-gold/35 flex items-center justify-between text-xs">
                      <span className="lib-index-label text-lib-gold font-bold">
                        500+ JUDUL
                      </span>
                      <span className="text-lib-paper/85 font-semibold">
                        Gulir ↓
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rich Printed Left Page (Warm Cream Collector's Ex Libris Page — NOT blank blue!) */}
                <div className="opening-book-cover-back p-3 sm:p-4 flex flex-col justify-between overflow-hidden border border-lib-line text-lib-ink">
                  <div className="h-full rounded-xl border border-dashed border-lib-gold/75 p-2.5 sm:p-3.5 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between shrink-0">
                      <span className="lib-index-label text-xs font-bold text-lib-vermilion">
                        EX LIBRIS
                      </span>
                      <Bookmark className="w-3.5 h-3.5 text-lib-gold fill-lib-gold" />
                    </div>

                    <div className="my-auto text-center space-y-1.5 px-1">
                      <p className="lib-serif-face text-sm sm:text-base font-bold text-lib-ink leading-snug italic">
                        &ldquo;Setiap halaman terbuka adalah pintu ke dunia baru.&rdquo;
                      </p>
                      <p className="text-xs text-lib-muted leading-snug">
                        Cek stok rak fisik langsung, reservasi gratis, dan bawa pulang tanpa antre.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-lib-line flex items-center justify-between text-xs shrink-0">
                      <span className="lib-index-label font-bold text-lib-cobalt">
                        14 HARI
                      </span>
                      <span className="lib-index-label font-bold text-lib-sage">
                        RP 0
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Flank Word (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:flex flex-1 justify-start select-none pointer-events-none will-change-transform"
            style={{
              opacity: 'var(--op-type-o, 1)',
              transform: 'translate3d(var(--op-line2-x, 0vw), 0, 0)',
            }}
          >
            <span className="lib-display-giant text-lib-cobalt">buku.</span>
          </div>
        </div>

        {/* Bottom Asymmetric Strip (Dwell 1) */}
        <div
          className={`relative z-30 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-2 flex flex-col md:flex-row md:items-end justify-between gap-3 ${
            hudHidden ? 'pointer-events-none' : ''
          }`}
          style={{ opacity: 'var(--op-hud-o, 1)' }}
        >
          <p className="text-xs sm:text-sm lg:text-base text-lib-muted max-w-sm leading-relaxed">
            Gulir untuk membuka sampul buku dan melangkah langsung ke dalam ruang baca perpustakaan Lexora.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={isAuthenticated ? '/catalog' : '/register'}
              className="h-11 px-6 inline-flex items-center justify-center gap-2 rounded-full bg-lib-ink text-lib-paper text-sm font-bold hover:bg-lib-cobalt transition-colors active:scale-95"
            >
              <span>{isAuthenticated ? 'Buka Katalog' : 'Daftar Gratis'}</span>
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full border-2 border-lib-gold"
              />
            </Link>

            <button
              type="button"
              onClick={onStartTour}
              disabled={isTouring}
              className="h-11 px-4.5 inline-flex items-center justify-center gap-2 rounded-full bg-lib-gold-soft border border-lib-gold/50 text-lib-ink text-sm font-bold hover:bg-lib-gold/30 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5 fill-lib-vermilion text-lib-vermilion" />
              <span>Tur Singkat · 15 dtk</span>
            </button>

            <button
              type="button"
              onClick={() => scrollEngine.scrollToStage('room', 0.25)}
              aria-label="Masuk ke ruang baca Lexora"
              className="h-11 w-11 inline-flex items-center justify-center rounded-full border border-lib-line bg-lib-page text-lib-ink hover:border-lib-ink transition-colors cursor-pointer"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ZERO-BLUR Full-Resolution HD Clip-Path Portal Layer (expands seamlessly into Act 2!) */}
        <div
          aria-hidden="true"
          className="opening-hd-portal pointer-events-none absolute inset-0 z-30 overflow-hidden bg-lib-ink"
        >
          <div className="opening-hd-portal-img relative w-full h-full">
            <Image
              src="/landing/lexora-reading-room.jpg"
              alt="Ruang Baca Perpustakaan Lexora"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-b from-lib-ink/55 via-lib-ink/10 to-lib-ink/45" />
          </div>
        </div>
      </div>
    </section>
  );
}
