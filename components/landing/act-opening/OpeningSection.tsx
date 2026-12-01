'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, CheckCircle2, Play } from 'lucide-react';
import { useStage } from '@/hooks/use-stage';
import { scrollEngine } from '@/lib/scroll/engine';
import { openingChoreography } from './choreography';
import { HERO_SHOWCASE_BOOKS, type ShelfBook } from '../types';

interface OpeningSectionProps {
  books: ShelfBook[];
  isAuthenticated: boolean;
  isTouring: boolean;
  onStartTour: () => void;
}

export function OpeningSection({
  books,
  isAuthenticated,
  isTouring,
  onStartTour,
}: OpeningSectionProps) {
  const [hudHidden, setHudHidden] = useState(false);
  const hudHiddenRef = useRef(false);

  const handleProgress = useCallback((p: number) => {
    const nextHidden = p > 0.3;
    if (nextHidden !== hudHiddenRef.current) {
      hudHiddenRef.current = nextHidden;
      setHudHidden(nextHidden);
    }
  }, []);

  const sectionRef = useStage<HTMLElement>({
    id: 'opening',
    surface: 'light',
    damping: 14,
    choreography: openingChoreography,
    onProgress: handleProgress,
  });

  const mainBook = HERO_SHOWCASE_BOOKS.main;
  const sheetBooks = books.slice(0, 6);

  return (
    <section
      ref={sectionRef}
      id="section-opening"
      className="runway-opening relative z-10 bg-lib-paper text-lib-ink"
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden pt-24 pb-5 sm:pb-8 flex flex-col justify-center">
        {/* Main Balanced Composition: Gigantic Headline (Left) + Oversized 3-Book Stage (Right) */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left 7 Columns — Gigantic Expressive Headline + Organic Hand-Drawn Brush Stroke + Copy & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h1 className="lib-display-giant text-lib-ink">
              <span
                className="block will-change-transform"
                style={{
                  opacity: 'var(--op-type-o, 1)',
                  transform: 'translate3d(var(--op-line1-x, 0vw), 0, 0)',
                }}
              >
                Buka dunia
              </span>
              <span
                className="relative inline-block text-lib-cobalt will-change-transform mt-1"
                style={{
                  opacity: 'var(--op-type-o, 1)',
                  transform: 'translate3d(var(--op-line2-x, 0vw), 0, 0)',
                }}
              >
                lewat buku.
                {/* Organic Hand-Drawn Marigold Brush Underline (No mechanical grid!) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 420 26"
                  fill="none"
                  className="w-full h-4 sm:h-6 -mt-1 sm:-mt-2 text-lib-gold pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M6 18 C95 6, 225 4, 414 14"
                    stroke="currentColor"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p
              className="text-sm sm:text-base lg:text-lg text-lib-muted max-w-lg leading-relaxed mt-3 sm:mt-5"
              style={{ opacity: 'var(--op-hud-o, 1)' }}
            >
              Temukan cerita seru dan ilmu baru di rak perpustakaan Lexora. Cek stok aslinya dari ponsel, reservasi gratis, lalu ambil di loket cukup pakai QR Pass.
            </p>

            {/* Primary Actions + Opt-In 15s Guided Tour */}
            <div
              className={`mt-5 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3 ${
                hudHidden ? 'pointer-events-none' : ''
              }`}
              style={{ opacity: 'var(--op-hud-o, 1)' }}
            >
              <Link
                href={isAuthenticated ? '/catalog' : '/register'}
                className="h-12 px-6 sm:px-7 inline-flex items-center justify-center gap-2.5 rounded-full bg-lib-ink text-lib-paper text-sm sm:text-base font-bold hover:bg-lib-cobalt transition-colors active:scale-95"
              >
                <span>{isAuthenticated ? 'Buka Katalog' : 'Daftar Gratis'}</span>
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full border-2 border-lib-gold"
                />
              </Link>

              <button
                type="button"
                onClick={onStartTour}
                disabled={isTouring}
                className="h-12 px-5 inline-flex items-center justify-center gap-2 rounded-full bg-lib-gold-soft border border-lib-gold/50 text-lib-ink text-sm font-bold hover:bg-lib-gold/30 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5 fill-lib-vermilion text-lib-vermilion" />
                <span>Tur Singkat · 15 dtk</span>
              </button>

              <button
                type="button"
                onClick={() => scrollEngine.scrollToStage('manifesto', 0.2)}
                aria-label="Gulir ke cerita berikutnya"
                className="h-12 w-12 inline-flex items-center justify-center rounded-full border border-lib-line bg-lib-page text-lib-ink hover:border-lib-ink transition-colors cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right 5 Columns — Oversized 3-Book Physical Stage (2x larger, vibrant all-ages covers) */}
          <div className="lg:col-span-5 flex items-center justify-center relative py-2 sm:py-4">
            {/* Organic Warm Sun Halo (subtle flat-cut paper circle, NOT AI blur glow) */}
            <div
              aria-hidden="true"
              className="absolute w-64 h-64 sm:w-88 sm:h-88 rounded-full bg-lib-gold-soft pointer-events-none"
            />

            {/* Companion Book Left (Harry Potter) */}
            <div className="opening-companion-left hidden sm:block absolute left-4 lg:left-0 rounded-xl overflow-hidden shadow-xl border border-lib-line bg-lib-page">
              <Image
                src={HERO_SHOWCASE_BOOKS.leftCompanion.coverUrl}
                alt={HERO_SHOWCASE_BOOKS.leftCompanion.title}
                fill
                sizes="190px"
                className="object-cover"
              />
              <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
            </div>

            {/* Companion Book Right (Bumi Manusia) */}
            <div className="opening-companion-right hidden sm:block absolute right-4 lg:right-0 rounded-xl overflow-hidden shadow-xl border border-lib-line bg-lib-page">
              <Image
                src={HERO_SHOWCASE_BOOKS.rightCompanion.coverUrl}
                alt={HERO_SHOWCASE_BOOKS.rightCompanion.title}
                fill
                sizes="190px"
                className="object-cover"
              />
              <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
            </div>

            {/* Center Focal Oversized 3D Opening Hardcover Book (Laskar Pelangi) */}
            <div className="opening-book-scene relative z-20">
              <div className="opening-book-assembly">
                {/* Gold Bookmark Ribbon */}
                <div
                  aria-hidden="true"
                  className="absolute -top-3.5 right-6 w-5 h-8 bg-lib-vermilion rounded-t-xs shadow-sm z-0"
                />

                {/* Inside Open Book Pages (Lexora Library Bookplate) */}
                <div className="opening-book-pages p-4 sm:p-5 flex flex-col justify-between text-lib-ink border border-lib-line">
                  <div>
                    <p className="lib-index-label text-xs font-bold text-lib-vermilion">
                      EX LIBRIS · LEXORA
                    </p>
                    <p className="text-sm sm:text-base font-extrabold text-lib-ink leading-snug mt-1.5">
                      {mainBook.title}
                    </p>
                    <p className="text-xs text-lib-muted mt-0.5">
                      {mainBook.author}
                    </p>
                  </div>

                  <div className="border-y border-dashed border-lib-line py-2.5 my-1 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-lib-muted">Lokasi Rak</span>
                      <span className="lib-index-label font-bold text-lib-cobalt">
                        {mainBook.shelfCode}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-lib-muted">Masa Pinjam</span>
                      <span className="lib-index-label font-bold text-lib-ink">
                        14 HARI · RP 0
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-bold text-lib-sage">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>5 Buku Siap di Rak</span>
                  </div>
                </div>

                {/* Hinged Front Hardcover (rotates open on scroll!) */}
                <div className="opening-book-cover">
                  <div className="opening-book-cover-front bg-lib-page border border-lib-line shadow-2xl">
                    <Image
                      src={mainBook.coverUrl}
                      alt={mainBook.title}
                      fill
                      priority
                      sizes="280px"
                      className="object-cover"
                    />
                    <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
                    <span className="lib-index-label absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-lib-ink/90 text-lib-gold text-xs font-bold shadow-md">
                      {mainBook.shelfCode}
                    </span>
                  </div>
                  <div className="opening-book-cover-back p-4 flex flex-col justify-end border border-white/20">
                    <span className="lib-index-label text-xs text-lib-paper/80 font-bold">
                      PERPUSTAKAAN LEXORA
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Vibrant Soft Sky Rounded Sheet Takeover (Rich Content — Zero Blank Screen!) */}
        <div
          aria-hidden="true"
          className="opening-sheet-takeover pointer-events-none absolute inset-0 z-30 bg-lib-sky text-lib-ink shadow-2xl pt-20 sm:pt-24 pb-6 px-5 sm:px-8 flex flex-col justify-between overflow-hidden"
        >
          <div className="max-w-7xl mx-auto w-full text-center mt-2 sm:mt-4">
            <p className="lib-index-label text-xs font-bold text-lib-vermilion uppercase">
              RUANG BACA LEXORA · 500+ KOLEKSI FISIK
            </p>
            <p className="lib-display-sheet text-lib-ink mt-2 max-w-5xl mx-auto">
              Setiap buku di rak, kini terlihat sebelum kamu melangkah.
            </p>
          </div>

          {/* Colorful Parade of Real Book Covers filling the lower half cleanly */}
          <div className="max-w-6xl mx-auto w-full grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-5 items-end pt-4">
            {sheetBooks.map((bk, idx) => (
              <div
                key={bk.id}
                className={`book-cover-frame relative rounded-xl overflow-hidden shadow-lg border-2 border-white bg-lib-page ${
                  idx % 2 === 0 ? '-rotate-2' : 'rotate-2 translate-y-2'
                }`}
              >
                <Image
                  src={bk.coverUrl}
                  alt={bk.title}
                  fill
                  sizes="180px"
                  className="object-cover"
                />
                <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
