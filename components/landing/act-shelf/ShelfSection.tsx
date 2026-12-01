'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin, X } from 'lucide-react';
import { useStage } from '@/hooks/use-stage';
import { shelfChoreography } from './choreography';
import type { ShelfBook } from '../types';

interface ShelfSectionProps {
  books: ShelfBook[];
  isAuthenticated: boolean;
}

export function ShelfSection({ books, isAuthenticated }: ShelfSectionProps) {
  const [selectedBook, setSelectedBook] = useState<ShelfBook | null>(null);

  useEffect(() => {
    if (!selectedBook) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedBook(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBook]);

  const resolveSurface = useCallback(
    (p: number) => (p >= 0.9 ? 'dark' : 'light'),
    []
  );

  const sectionRef = useStage<HTMLElement>({
    id: 'shelf',
    surface: 'light',
    surfaceResolver: resolveSurface,
    damping: 14,
    choreography: shelfChoreography,
  });

  return (
    <section
      ref={sectionRef}
      id="section-shelf"
      className="runway-shelf relative z-20 bg-lib-page text-lib-ink"
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden pt-20 sm:pt-24 pb-5 sm:pb-7 flex flex-col justify-between">
        {/* Top Editorial Header + Smooth Progress Bar */}
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-6">
            <div>
              <span className="lib-index-label text-xs font-bold text-lib-vermilion">
                02 / JELAJAH RAK BUKU
              </span>
              <h2 className="lib-display-act text-lib-ink mt-0.5">
                Buku fisik seru siap dibawa pulang.
              </h2>
            </div>

            <Link
              href={isAuthenticated ? '/catalog' : '/register'}
              className="h-11 px-5 inline-flex items-center gap-2 rounded-full bg-lib-paper border border-lib-line text-lib-ink text-xs sm:text-sm font-bold hover:border-lib-ink transition-colors whitespace-nowrap shrink-0 w-fit"
            >
              <span>Jelajahi 500+ Koleksi</span>
              <ArrowRight className="w-4 h-4 text-lib-cobalt" />
            </Link>
          </div>

          <div className="mt-3 h-1 w-full rounded-full bg-lib-stone overflow-hidden">
            <div
              aria-hidden="true"
              className="h-full rounded-full bg-lib-cobalt"
              style={{ width: 'var(--shelf-bar, 0%)' }}
            />
          </div>
        </div>

        {/* Center: WEFLASH-Scale Large Horizontal Book Spreads */}
        <div className="relative flex-1 flex items-center overflow-hidden my-2">
          <div className="shelf-track flex items-stretch gap-5 sm:gap-7 px-5 sm:px-10 md:px-14 w-max">
            {books.map((book, idx) => (
              <button
                key={book.id}
                type="button"
                onClick={() => setSelectedBook(book)}
                aria-label={`Lihat detail buku ${book.title}`}
                className="group relative w-76 sm:w-96 lg:w-112 shrink-0 text-left rounded-3xl bg-lib-paper border border-lib-line p-4 sm:p-5 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex items-center gap-4 sm:gap-5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-cobalt"
              >
                {/* WEFLASH-inspired Tilted Tactile Availability Stamp */}
                <span
                  className={`lib-index-label absolute -top-3 right-5 z-20 px-3 py-1 rounded-md text-xs font-bold shadow-sm transition-transform duration-200 group-hover:scale-105 ${
                    idx % 3 === 0
                      ? 'bg-lib-sage text-white -rotate-3'
                      : idx % 3 === 1
                        ? 'bg-lib-vermilion text-white rotate-2'
                        : 'bg-lib-cobalt text-white -rotate-2'
                  }`}
                >
                  {idx % 3 === 1 ? 'FAVORIT PEMBACA' : 'SIAP DI RAK'}
                </span>

                {/* Large Physical Hardcover Book (Left) */}
                <div className="relative w-28 sm:w-36 lg:w-40 shrink-0 flex items-stretch rounded-xl overflow-hidden shadow-lg border border-lib-line bg-lib-stone">
                  <div
                    aria-hidden="true"
                    className={`w-2.5 shrink-0 ${book.spineColorClass}`}
                  />
                  <div className="book-cover-frame relative flex-1">
                    <Image
                      src={book.coverUrl}
                      alt={book.title}
                      fill
                      sizes="(max-width: 640px) 130px, 180px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
                  </div>
                </div>

                {/* Rich Story Teaser & Real-Time Shelf Metadata (Right) */}
                <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-1">
                  <div>
                    <p className="lib-index-label text-xs font-bold text-lib-vermilion truncate">
                      {book.category}
                    </p>
                    <h3 className="text-lg sm:text-xl font-extrabold text-lib-ink leading-snug mt-1 line-clamp-2">
                      {book.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-lib-muted truncate mt-0.5">
                      {book.author}
                    </p>
                    <p className="text-xs sm:text-sm text-lib-muted leading-relaxed mt-2.5 line-clamp-3">
                      {book.description}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-lib-line flex items-center justify-between gap-2 text-xs">
                    <span className="lib-index-label font-bold text-lib-cobalt whitespace-nowrap">
                      {book.shelfCode}
                    </span>
                    <span className="lib-index-label font-bold text-lib-sage bg-lib-sage-soft px-2.5 py-0.5 rounded-full tabular whitespace-nowrap">
                      {book.availableStock}/{book.totalStock} siap
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Quiet Hint */}
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 shrink-0 flex items-center justify-between text-xs sm:text-sm text-lib-muted">
          <span className="lib-index-label font-bold text-lib-ink">
            GULIR UNTUK MENYUSURI RAK →
          </span>
          <span className="hidden sm:inline">
            Klik kartu buku mana saja untuk melihat detail lengkap
          </span>
        </div>

        {/* Joyful Royal Cobalt Stepped Bookmark Curtain Wipe into Act 4 */}
        <div
          aria-hidden="true"
          className="shelf-curtain pointer-events-none absolute inset-0 z-30 bg-lib-cobalt text-lib-paper flex flex-col items-center justify-center px-8 text-center"
        >
          <span className="lib-index-label text-xs sm:text-sm font-bold text-lib-gold">
            03 / CARA PINJAM DI LEXORA
          </span>
          <p className="lib-display-sheet text-lib-paper mt-3 max-w-4xl">
            Semudah empat langkah dari ponselmu.
          </p>
        </div>

        {/* Interactive Book Inspector Modal */}
        {selectedBook && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Detail buku ${selectedBook.title}`}
            className="absolute inset-0 z-40 bg-lib-ink/55 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedBook(null)}
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-lib-paper border border-lib-line p-5 sm:p-6 shadow-2xl text-lib-ink"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="book-cover-frame relative w-24 sm:w-28 shrink-0 rounded-xl overflow-hidden bg-lib-stone shadow-md border border-lib-line">
                  <Image
                    src={selectedBook.coverUrl}
                    alt={selectedBook.title}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                  <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="lib-index-label text-xs font-bold text-lib-vermilion">
                        {selectedBook.category} · {selectedBook.year}
                      </p>
                      <h3 className="text-lg sm:text-xl font-extrabold text-lib-ink leading-tight mt-0.5">
                        {selectedBook.title}
                      </h3>
                      <p className="text-sm text-lib-muted mt-0.5">
                        {selectedBook.author}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedBook(null)}
                      aria-label="Tutup detail buku"
                      className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-lib-stone text-lib-ink hover:bg-lib-line cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-lib-muted leading-relaxed mt-3">
                    {selectedBook.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs font-bold">
                    <span className="lib-index-label inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lib-page border border-lib-line text-lib-ink">
                      <MapPin className="w-3.5 h-3.5 text-lib-cobalt" />
                      {selectedBook.shelfCode}
                    </span>
                    <span className="lib-index-label inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lib-sage-soft text-lib-sage tabular">
                      {selectedBook.availableStock} dari {selectedBook.totalStock} tersedia
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-lib-line flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  className="h-10 px-4 rounded-full text-sm font-semibold text-lib-muted hover:text-lib-ink cursor-pointer"
                >
                  Tutup
                </button>
                <Link
                  href={isAuthenticated ? '/catalog' : '/register'}
                  className="h-10 px-5 inline-flex items-center gap-2 rounded-full bg-lib-ink text-lib-paper text-sm font-bold hover:bg-lib-cobalt transition-colors"
                >
                  <span>
                    {isAuthenticated
                      ? 'Reservasi Sekarang'
                      : 'Daftar untuk Pinjam'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
