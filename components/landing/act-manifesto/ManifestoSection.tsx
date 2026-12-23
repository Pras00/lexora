'use client';

import { useCallback, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStage } from '@/lib/hooks/use-stage';
import { scrollEngine } from '@/lib/scroll/engine';
import { CollectorBookCover, type CollectorArtKey } from '../CollectorBookCover';
import { getGenreDrumIndex, manifestoChoreography } from './choreography';

const GENRE_DRUM: {
  name: string;
  shelf: string;
  artKey: CollectorArtKey;
  accent: string;
  pillBg: string;
}[] = [
  {
    name: 'Petualangan & Sastra',
    shelf: 'RAK C · 140+ judul',
    artKey: 'laskar-pelangi',
    accent: 'text-lib-cobalt',
    pillBg: 'bg-lib-cobalt',
  },
  {
    name: 'Fantasi & Fiksi Seru',
    shelf: 'RAK F · 115+ judul',
    artKey: 'harry-potter',
    accent: 'text-lib-vermilion',
    pillBg: 'bg-lib-vermilion',
  },
  {
    name: 'Sains & Semesta',
    shelf: 'RAK E · 125+ judul',
    artKey: 'kosmos',
    accent: 'text-lib-sage',
    pillBg: 'bg-lib-sage',
  },
  {
    name: 'Pengembangan Diri',
    shelf: 'RAK B · 130+ judul',
    artKey: 'filosofi-teras',
    accent: 'text-lib-ink',
    pillBg: 'bg-lib-gold',
  },
];

export function ManifestoSection() {
  const [genreIdx, setGenreIdx] = useState(0);
  const [manualPicked, setManualPicked] = useState(false);
  const lastIdxRef = useRef(0);
  const manualRef = useRef(false);

  const handleProgress = useCallback((p: number) => {
    const next = getGenreDrumIndex(p);
    if (next !== lastIdxRef.current) {
      lastIdxRef.current = next;
      if (!manualRef.current) {
        setGenreIdx(next);
      }
    }
  }, []);

  const sectionRef = useStage<HTMLElement>({
    id: 'manifesto',
    surface: 'light',
    damping: 14,
    choreography: manifestoChoreography,
    onProgress: handleProgress,
  });

  const activeGenre = GENRE_DRUM[genreIdx];

  const handlePickGenre = (idx: number) => {
    manualRef.current = true;
    setManualPicked(true);
    setGenreIdx(idx);
  };

  return (
    <section
      ref={sectionRef}
      id="section-manifesto"
      className="runway-manifesto relative z-20 bg-lib-sky text-lib-ink"
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden pt-20 sm:pt-24 pb-6 sm:pb-8 flex flex-col justify-between">
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 flex-1 flex flex-col justify-between">
          {/* Top Quiet Chapter Label (Zero mechanical gridlines!) */}
          <div className="flex items-center justify-between gap-4">
            <span className="lib-index-label text-xs font-bold text-lib-cobalt">
              01 / KENAPA MEMBACA JADI LEBIH SERU
            </span>
            <span className="lib-index-label text-xs font-bold text-lib-vermilion hidden sm:inline">
              STOK RAK LANGSUNG · GRATIS
            </span>
          </div>

          {/* Center: GIGANTIC Editorial Manifesto with Inline Real Book Capsules & Scroll-Drawn Hand Brush Strokes */}
          <div className="my-auto py-3 sm:py-5 w-full">
            <div className="lib-manifesto-giant text-lib-ink">
              <span
                className="transition-opacity duration-150"
                style={{ opacity: 'var(--man-w0, 1)' }}
              >
                Pernah jauh-jauh ke perpustakaan,{' '}
              </span>
              <span
                className="transition-opacity duration-150"
                style={{ opacity: 'var(--man-w1, 0.24)' }}
              >
                eh buku{' '}
                <span className="inline-flex align-middle mx-1 relative w-8 h-10 sm:w-11 sm:h-14 rounded-md overflow-hidden shadow-md border-2 border-white -rotate-3">
                  <CollectorBookCover
                    artKey="harry-potter"
                    title="Harry Potter"
                    author="J.K. Rowling"
                    compact
                  />
                </span>{' '}
                incaranmu sedang dipinjam orang lain?{' '}
              </span>
              <span
                className="relative inline transition-opacity duration-150 text-lib-cobalt"
                style={{ opacity: 'var(--man-w2, 0.24)' }}
              >
                Di Lexora,{' '}
                <span className="relative inline-block">
                  isi rak terlihat langsung
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 320 18"
                    fill="none"
                    className="absolute left-0 -bottom-1 sm:-bottom-1.5 w-full h-3 sm:h-4 text-lib-gold pointer-events-none"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M4 13 C80 4, 210 3, 316 11"
                      pathLength={1}
                      stroke="currentColor"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray="1"
                      style={{ strokeDashoffset: 'var(--man-u1, 1)' }}
                    />
                  </svg>
                </span>{' '}
                dari ponselmu.{' '}
              </span>
              <span
                className="transition-opacity duration-150"
                style={{ opacity: 'var(--man-w3, 0.24)' }}
              >
                Pilih sampai 5 buku{' '}
                <span className="inline-flex align-middle mx-1 relative w-8 h-10 sm:w-11 sm:h-14 rounded-md overflow-hidden shadow-md border-2 border-white rotate-3">
                  <CollectorBookCover
                    artKey="kosmos"
                    title="Kosmos"
                    author="Carl Sagan"
                    compact
                  />
                </span>{' '}
                favorit,{' '}
              </span>
              <span
                className="relative inline transition-opacity duration-150 text-lib-vermilion"
                style={{ opacity: 'var(--man-w4, 0.24)' }}
              >
                lalu ambil cepat pakai{' '}
                <span className="relative inline-block">
                  QR Pass di loket.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 280 18"
                    fill="none"
                    className="absolute left-0 -bottom-1 sm:-bottom-1.5 w-full h-3 sm:h-4 text-lib-vermilion/55 pointer-events-none"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M4 12 C90 16, 190 4, 276 11"
                      pathLength={1}
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray="1"
                      style={{ strokeDashoffset: 'var(--man-u2, 1)' }}
                    />
                  </svg>
                </span>
              </span>
            </div>
          </div>

          {/* Bottom: Joyful Interactive Genre Bar with Live Book Cover Preview */}
          <div
            className="rounded-3xl bg-lib-page border border-lib-line p-3.5 sm:p-4 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 will-change-transform"
            style={{
              opacity: 'var(--man-drum-o, 0)',
              transform: 'translate3d(0, var(--man-drum-y, 20px), 0)',
            }}
          >
            <div className="flex items-center gap-3.5">
              <div className="relative w-11 h-14 rounded-lg overflow-hidden shadow-sm shrink-0 border border-lib-line bg-lib-stone">
                <CollectorBookCover
                  artKey={activeGenre.artKey}
                  title={activeGenre.name}
                  author="Lexora"
                  compact
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-lib-muted">
                  Hari ini ingin baca apa?
                </p>
                <p
                  className={`text-base sm:text-lg font-extrabold leading-tight truncate ${activeGenre.accent}`}
                >
                  {activeGenre.name}
                </p>
                <p className="lib-index-label text-xs text-lib-muted">
                  {activeGenre.shelf}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
              <div className="flex items-center gap-1.5">
                {GENRE_DRUM.map((item, idx) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => handlePickGenre(idx)}
                    aria-label={`Pilih kategori ${item.name}`}
                    className={`h-9 px-3 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      genreIdx === idx
                        ? `${item.pillBg} text-white`
                        : 'bg-lib-sky text-lib-ink hover:bg-lib-cobalt-soft'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollEngine.scrollToStage('shelf', 0.12)}
                className="h-9 px-4.5 inline-flex items-center gap-2 rounded-full bg-lib-ink text-lib-paper text-xs font-bold hover:bg-lib-cobalt transition-colors cursor-pointer"
              >
                <span>
                  {manualPicked ? `Buka ${activeGenre.name}` : 'Susuri Rak Buku'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
