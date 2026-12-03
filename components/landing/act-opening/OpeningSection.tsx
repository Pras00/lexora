'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  Bookmark,
  BookOpen,
  Compass,
  Play,
  QrCode,
} from 'lucide-react';
import { LexoraMark } from '@/components/shared/LexoraLogo';
import { useStage } from '@/hooks/use-stage';
import { scrollEngine } from '@/lib/scroll/engine';
import { clamp } from '@/lib/scroll/math';
import { GoldenDustCanvas } from './GoldenDustCanvas';
import {
  computeFallbackMetrics,
  openingChoreography,
  type FlyThroughMetrics,
} from './choreography';
import type { ShelfBook } from '../types';

interface OpeningSectionProps {
  books: ShelfBook[];
  isAuthenticated: boolean;
  isTouring: boolean;
  onStartTour: () => void;
}

interface RoomHotspot {
  id: string;
  label: string;
  shortLabel: string;
  tag: string;
  title: string;
  body: string;
  ctaLabel: string;
  jumpTarget: { id: string; progress: number };
  posClass: string;
  accentClass: string;
  icon: typeof BookOpen;
}

const HOTSPOTS: RoomHotspot[] = [
  {
    id: 'literature',
    label: 'Rak Sastra & Petualangan',
    shortLabel: 'Rak Sastra',
    tag: 'RAK C & F · 140+ JUDUL',
    title: 'Cerita seru dari Laskar Pelangi sampai Harry Potter.',
    body: 'Semua novel klasik, fiksi remaja, hingga kisah petualangan tercatat stok fisiknya secara langsung sebelum kamu datang.',
    ctaLabel: 'Susuri Rak Koleksi',
    jumpTarget: { id: 'shelf', progress: 0.14 },
    posClass: 'hotspot-literature',
    accentClass: 'bg-lib-vermilion',
    icon: BookOpen,
  },
  {
    id: 'science',
    label: 'Mezzanine Sains & Pengetahuan',
    shortLabel: 'Pojok Sains',
    tag: 'RAK B & E · 255+ JUDUL',
    title: 'Jelajahi semesta, sejarah, hingga pengembangan diri.',
    body: 'Pinjam hingga 3 buku sekaligus untuk 14 hari penuh, gratis tanpa biaya reservasi, dan bisa diperpanjang mandiri.',
    ctaLabel: 'Lihat Alasan Lexora',
    jumpTarget: { id: 'manifesto', progress: 0.35 },
    posClass: 'hotspot-science',
    accentClass: 'bg-lib-cobalt',
    icon: Compass,
  },
  {
    id: 'desk',
    label: 'Loket QR Pickup Pass',
    shortLabel: 'Loket QR',
    tag: 'SERAH-TERIMA 3 DETIK',
    title: 'Ambil buku fisik tanpa antre formulir kertas.',
    body: 'Tunjukkan QR Pickup Pass dari ponselmu di meja sirkulasi berlampu hangat ini — petugas memindai sekali dan buku langsung di tangan.',
    ctaLabel: 'Lihat Cara Pinjam',
    jumpTarget: { id: 'phone', progress: 0.2 },
    posClass: 'hotspot-desk',
    accentClass: 'bg-lib-gold',
    icon: QrCode,
  },
];

export function OpeningSection({
  isAuthenticated,
  isTouring,
  onStartTour,
}: OpeningSectionProps) {
  const [hudHidden, setHudHidden] = useState(false);
  const [dustActive, setDustActive] = useState(false);
  const [roomInteractive, setRoomInteractive] = useState(false);
  const [activeSpotId, setActiveSpotId] = useState<string>('literature');

  const hudHiddenRef = useRef(false);
  const dustActiveRef = useRef(false);
  const roomInteractiveRef = useRef(false);

  const stickyStageRef = useRef<HTMLDivElement | null>(null);
  const archHoleRef = useRef<HTMLDivElement | null>(null);
  const metricsRef = useRef<FlyThroughMetrics>(computeFallbackMetrics());
  const measuredRef = useRef(false);

  const measureSettledBook = useCallback(() => {
    const stageEl = stickyStageRef.current;
    const holeEl = archHoleRef.current;
    if (!stageEl || !holeEl) return;

    const sRect = stageEl.getBoundingClientRect();
    const hRect = holeEl.getBoundingClientRect();
    if (sRect.width <= 0 || sRect.height <= 0 || hRect.width <= 20) return;

    const vw = sRect.width;
    const vh = sRect.height;

    const holeW = hRect.width;
    const holeH = hRect.height;
    const holeCenterX = hRect.left - sRect.left + holeW * 0.5;
    const holeCenterY = hRect.top - sRect.top + holeH * 0.5;

    const roomInitialScale = clamp(
      Math.max((holeW * 1.06) / vw, (holeH * 1.06) / vh),
      0.34,
      0.75
    );
    const bookFlyScale = Math.max(7.2, Math.max(vw / holeW, vh / holeH) * 1.6);

    metricsRef.current = {
      vw,
      vh,
      holeW,
      holeH,
      holeCenterX,
      holeCenterY,
      roomInitialScale,
      bookFlyScale,
    };
    measuredRef.current = true;
  }, []);

  useEffect(() => {
    const updateFallback = () => {
      measuredRef.current = false;
      metricsRef.current = computeFallbackMetrics(
        window.innerWidth,
        window.innerHeight
      );
    };
    updateFallback();
    window.addEventListener('resize', updateFallback, { passive: true });
    return () => window.removeEventListener('resize', updateFallback);
  }, []);

  const choreography = useCallback(
    (p: number) => openingChoreography(p, metricsRef.current),
    []
  );

  const handleProgress = useCallback(
    (p: number) => {
      // Measure exact settled page & arch coordinates while book is flat at dead center BEFORE fly-through!
      if (p >= 0.25 && p <= 0.46 && !measuredRef.current) {
        measureSettledBook();
      }

      const nextHudHidden = p > 0.14;
      if (nextHudHidden !== hudHiddenRef.current) {
        hudHiddenRef.current = nextHudHidden;
        setHudHidden(nextHudHidden);
      }

      const nextDust = p >= 0.44;
      if (nextDust !== dustActiveRef.current) {
        dustActiveRef.current = nextDust;
        setDustActive(nextDust);
      }

      const nextRoomActive = p >= 0.71;
      if (nextRoomActive !== roomInteractiveRef.current) {
        roomInteractiveRef.current = nextRoomActive;
        setRoomInteractive(nextRoomActive);
      }
    },
    [measureSettledBook]
  );

  const resolveSurface = useCallback(
    (p: number) => (p >= 0.64 ? 'dark' : 'light'),
    []
  );

  const sectionRef = useStage<HTMLElement>({
    id: 'opening',
    surface: 'light',
    surfaceResolver: resolveSurface,
    choreography,
    onProgress: handleProgress,
  });

  const activeSpot =
    HOTSPOTS.find((h) => h.id === activeSpotId) || HOTSPOTS[0];
  const ActiveIcon = activeSpot.icon;

  return (
    <section
      ref={sectionRef}
      id="section-opening"
      className="runway-opening relative z-10 bg-lib-paper text-lib-ink"
    >
      <div
        ref={stickyStageRef}
        className="sticky top-0 h-svh w-full overflow-hidden pt-20 sm:pt-24 pb-5 sm:pb-7 flex flex-col justify-between"
      >
        {/* ============================================================
            LAYER 1 (z-10, BEHIND THE BOOK!):
            THE ONE AND ONLY HD SUNLIT READING ROOM IMAGE!
            Visible straight through the transparent SVG arch cutout on HAL. 03!
            100% consistent centered aisle view & golden sunlight from first glimpse to fullscreen!
            ============================================================ */}
        <div
          aria-hidden={!roomInteractive}
          className="fly-room-mask pointer-events-none absolute inset-0 z-10 overflow-hidden"
        >
          <div className="fly-room-canvas relative w-full h-full">
            <Image
              src="/landing/lexora-reading-room.jpg"
              alt="Di dalam Ruang Baca Perpustakaan Lexora"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            {/* Soft text readability vignette ONLY fades in after arriving inside the room (p >= 0.70) */}
            <div className="fly-room-vignette absolute inset-0 bg-linear-to-b from-lib-ink/55 via-transparent to-lib-ink/60" />
          </div>
        </div>

        {/* Top Row (z-15): Giant Opening Headline */}
        <div
          className="relative z-15 max-w-7xl mx-auto w-full px-5 sm:px-8 text-center select-none pointer-events-none"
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

        {/* ============================================================
            LAYER 2 (z-20, IN FRONT OF THE ROOM!):
            FOREGROUND FLY-THROUGH BOOK CAMERA RIG
            Zooms the open SVG-cutout book PAST the viewer's eyes (1x -> ~8x)
            so the gold arch & pages surround the view and fly outward past all 4 edges!
            ============================================================ */}
        <div className="fly-book-camera pointer-events-none absolute inset-0 z-20 flex flex-col justify-between pt-20 sm:pt-24 pb-5 sm:pb-7">
          <div className="h-12 shrink-0" aria-hidden="true" />

          <div className="opening-book-scene relative flex-1 max-w-7xl mx-auto w-full px-5 sm:px-8 flex items-center justify-center gap-6 lg:gap-10">
            {/* Curated Editorial Flank Notes (Dwell 2) */}
            <div
              aria-hidden="true"
              className="hidden xl:flex absolute left-6 top-1/2 -translate-y-1/2 max-w-44 flex-col gap-2 will-change-transform"
              style={{
                opacity: 'var(--op-flank-o, 0)',
                transform: 'translate3d(0, var(--op-flank-y, 18px), 0)',
              }}
            >
              <span className="lib-index-label text-xs font-bold text-lib-vermilion">
                BAB PEMBUKA
              </span>
              <p className="text-sm font-bold text-lib-ink leading-snug">
                500+ buku fisik di rak nyata, siap dipinjam gratis.
              </p>
              <div className="w-12 h-0.5 bg-lib-gold rounded-full" />
            </div>

            <div
              aria-hidden="true"
              className="hidden xl:flex absolute right-6 top-1/2 -translate-y-1/2 max-w-44 flex-col items-end text-right gap-2 will-change-transform"
              style={{
                opacity: 'var(--op-flank-o, 0)',
                transform: 'translate3d(0, var(--op-flank-y, 18px), 0)',
              }}
            >
              <span className="lib-index-label text-xs font-bold text-lib-cobalt">
                MASUK KE RUANG BACA
              </span>
              <p className="text-sm font-bold text-lib-ink leading-snug">
                Terus gulir untuk melangkah masuk menembus halaman buku →
              </p>
              <div className="w-12 h-0.5 bg-lib-cobalt rounded-full" />
            </div>

            {/* Left Flank Word */}
            <div
              aria-hidden="true"
              className="hidden lg:flex flex-1 justify-end select-none will-change-transform"
              style={{
                opacity: 'var(--op-type-o, 1)',
                transform: 'translate3d(var(--op-line1-x, 0vw), 0, 0)',
              }}
            >
              <span className="lib-display-giant text-lib-cobalt">lewat</span>
            </div>

            {/* Center 3D Book Assembly */}
            <div className="relative flex items-center justify-center shrink-0">
              <div
                aria-hidden="true"
                className="absolute w-56 h-56 sm:w-80 sm:h-80 rounded-full bg-lib-gold-soft"
                style={{ opacity: 'var(--op-type-o, 1)' }}
              />

              <div className="opening-book-assembly">
                {/* Swallowtail Bookmark Ribbon */}
                <div
                  aria-hidden="true"
                  className="absolute -top-4 right-7 w-5 h-9 bg-lib-vermilion rounded-t-xs shadow-sm z-0"
                />

                {/* RIGHT BASE PAGE (HAL. 03): Real SVG Passe-Partout Cream Page with Transparent Arched Window Cutout! */}
                <div className="opening-book-cutout-page">
                  <svg
                    viewBox="0 0 200 300"
                    className="w-full h-full block drop-shadow-xs"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {/* Opaque cream page margin with TRUE transparent arched cutout hole (evenodd) */}
                    <path
                      fill="#FFFDF7"
                      fillRule="evenodd"
                      d="M 0 0 H 190 Q 200 0 200 10 V 290 Q 200 300 190 300 H 0 Z M 18 116 A 82 82 0 0 1 182 116 V 258 Q 182 266 174 266 H 26 Q 18 266 18 258 Z"
                    />
                    {/* Subtle spine crease shading along left edge */}
                    <rect
                      x="0"
                      y="0"
                      width="12"
                      height="300"
                      fill="rgba(23, 27, 44, 0.08)"
                    />
                    {/* Outer page border */}
                    <path
                      fill="none"
                      stroke="#E6DEC9"
                      strokeWidth="1.5"
                      d="M 0 0.75 H 190 Q 199.25 0.75 199.25 10 V 290 Q 199.25 299.25 190 299.25 H 0"
                    />
                    {/* Golden Foil Archway Window Frame */}
                    <path
                      fill="none"
                      stroke="#F2A918"
                      strokeWidth="2.5"
                      d="M 18 116 A 82 82 0 0 1 182 116 V 258 Q 182 266 174 266 H 26 Q 18 266 18 258 Z"
                    />
                  </svg>

                  {/* Invisible measurement probe matching the SVG arch hole bounds */}
                  <div
                    ref={archHoleRef}
                    aria-hidden="true"
                    className="arch-hole-probe absolute"
                  />

                  {/* Page Header & Footer printed on the solid cream margins */}
                  <div className="absolute top-2.5 inset-x-3.5 flex items-center justify-between text-xs">
                    <span className="lib-index-label font-bold text-lib-vermilion">
                      HAL. 03
                    </span>
                    <span className="lib-index-label text-lib-muted">
                      RUANG BACA
                    </span>
                  </div>
                  <p className="lib-index-label absolute bottom-2 inset-x-0 text-xs font-bold text-lib-cobalt text-center">
                    LEXORA LIBRARY
                  </p>
                </div>

                {/* REAL 2-SIDED TURNING PAPER LEAF (HAL. 01 Front / HAL. 02 EX LIBRIS Back) */}
                <div className="opening-leaf">
                  <div className="opening-leaf-front p-3.5 sm:p-4 flex flex-col justify-between overflow-hidden border border-lib-line text-lib-ink">
                    <div className="flex items-center justify-between text-xs">
                      <span className="lib-index-label font-bold text-lib-cobalt">
                        HAL. 01
                      </span>
                      <span className="lib-index-label text-lib-muted">
                        PENGANTAR
                      </span>
                    </div>

                    <div className="my-auto space-y-2.5">
                      <p className="lib-serif-face text-sm sm:text-base font-extrabold text-lib-ink leading-snug">
                        Perpustakaan fisik yang terasa ringan.
                      </p>
                      <div className="space-y-1.5 text-xs text-lib-muted">
                        <p className="flex items-center justify-between border-b border-lib-line pb-1">
                          <span>Koleksi Rak</span>
                          <span className="lib-index-label font-bold text-lib-ink">
                            500+ JUDUL
                          </span>
                        </p>
                        <p className="flex items-center justify-between border-b border-lib-line pb-1">
                          <span>Masa Pinjam</span>
                          <span className="lib-index-label font-bold text-lib-cobalt">
                            14 HARI
                          </span>
                        </p>
                        <p className="flex items-center justify-between">
                          <span>Reservasi</span>
                          <span className="lib-index-label font-bold text-lib-sage">
                            GRATIS · RP 0
                          </span>
                        </p>
                      </div>
                    </div>

                    <p className="lib-index-label text-xs text-lib-vermilion font-bold text-right">
                      Balik halaman →
                    </p>
                  </div>

                  <div className="opening-leaf-back p-3 sm:p-4 flex flex-col justify-between overflow-hidden border border-lib-line text-lib-ink">
                    <div className="h-full rounded-xl border border-dashed border-lib-gold/80 p-2.5 sm:p-3.5 flex flex-col justify-between overflow-hidden">
                      <div className="flex items-center justify-between shrink-0">
                        <span className="lib-index-label text-xs font-bold text-lib-vermilion">
                          HAL. 02 · EX LIBRIS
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

                {/* HINGED ROYAL COBALT FRONT HARDCOVER */}
                <div className="opening-book-cover">
                  <div className="opening-book-cover-front p-3.5 sm:p-4 flex flex-col justify-between text-lib-paper shadow-2xl border border-white/20">
                    <div className="book-spine-sheen absolute inset-0" />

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

                  <div className="opening-book-cover-back p-4 flex flex-col justify-between overflow-hidden border border-lib-line text-lib-ink">
                    <span className="lib-index-label text-xs font-bold text-lib-cobalt">
                      KARTU SAMPUL DALAM
                    </span>
                    <div className="my-auto text-center">
                      <LexoraMark className="w-10 h-10 mx-auto" />
                      <p className="lib-serif-face text-sm font-bold text-lib-ink mt-2">
                        Perpustakaan Lexora
                      </p>
                      <p className="lib-index-label text-xs text-lib-muted mt-1">
                        SIRKULASI FISIK · QR PASS
                      </p>
                    </div>
                    <span className="lib-index-label text-xs text-lib-muted text-center">
                      EST. 2026
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Flank Word */}
            <div
              aria-hidden="true"
              className="hidden lg:flex flex-1 justify-start select-none will-change-transform"
              style={{
                opacity: 'var(--op-type-o, 1)',
                transform: 'translate3d(var(--op-line2-x, 0vw), 0, 0)',
              }}
            >
              <span className="lib-display-giant text-lib-cobalt">buku.</span>
            </div>
          </div>

          <div className="h-11 shrink-0" aria-hidden="true" />
        </div>

        {/* ============================================================
            LAYER 3 (z-25): FAIRYTALE GOLDEN SUNBEAM BLOOM & DUST MOTES
            Warm golden light washes past the lens as you cross into the book!
            ============================================================ */}
        <div
          aria-hidden="true"
          className="fly-sunbeam-bloom pointer-events-none absolute inset-0 z-25"
        />
        <div
          aria-hidden="true"
          className="fly-dust-layer pointer-events-none absolute inset-0 z-25"
        >
          <GoldenDustCanvas active={dustActive} />
        </div>

        {/* Bottom Asymmetric Strip (Dwell 1 — z-30) */}
        <div
          className={`relative z-30 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-2 flex flex-col md:flex-row md:items-end justify-between gap-3 ${
            hudHidden ? 'pointer-events-none' : ''
          }`}
          style={{ opacity: 'var(--op-hud-o, 1)' }}
        >
          <p className="text-xs sm:text-sm lg:text-base text-lib-muted max-w-sm leading-relaxed">
            Gulir untuk membuka sampul buku dan melangkah langsung menembus halaman ke ruang baca Lexora.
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
              onClick={() => scrollEngine.scrollToStage('opening', 0.8)}
              aria-label="Masuk ke ruang baca Lexora"
              className="h-11 w-11 inline-flex items-center justify-center rounded-full border border-lib-line bg-lib-page text-lib-ink hover:border-lib-ink transition-colors cursor-pointer"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ============================================================
            LAYER 4 (z-35): INTERACTIVE READING ROOM HOTSPOTS (Dwell 3: 0.71 -> 1.00)
            ============================================================ */}
        <div
          className={`absolute inset-0 z-35 h-full w-full pt-20 sm:pt-24 pb-5 sm:pb-7 px-5 sm:px-8 flex flex-col justify-between will-change-transform ${
            roomInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
          style={{
            opacity: 'var(--op-room-ui-o, 0)',
            transform: 'translate3d(0, var(--op-room-ui-y, 18px), 0)',
          }}
        >
          <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="lib-index-label text-xs font-bold text-lib-gold drop-shadow-xs">
                DI DALAM RUANG BACA LEXORA
              </span>
              <h2 className="lib-display-act text-white drop-shadow-md mt-0.5">
                Selamat datang di perpustakaanmu.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-lib-paper/90 max-w-xs drop-shadow-xs">
              Ketuk titik-titik hangat di ruangan ini untuk mengintip rak buku dan loket pengambilan QR.
            </p>
          </div>

          <div className="relative flex-1 w-full max-w-7xl mx-auto">
            {HOTSPOTS.map((spot) => {
              const isSelected = activeSpotId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveSpotId(spot.id)}
                  aria-label={`Jelajahi ${spot.label}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none ${spot.posClass}`}
                >
                  <span
                    aria-hidden="true"
                    className={`animate-hotspot-ping absolute inset-0 rounded-full ${spot.accentClass}`}
                  />
                  <span
                    className={`relative flex items-center gap-2 rounded-full border-2 border-white px-3 py-1.5 shadow-xl transition-transform duration-200 group-hover:scale-105 ${
                      isSelected
                        ? 'bg-lib-paper text-lib-ink scale-105'
                        : 'bg-lib-ink/85 text-white backdrop-blur-xs'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${spot.accentClass}`}
                    />
                    <span className="text-xs font-bold whitespace-nowrap hidden sm:inline">
                      {spot.shortLabel}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="max-w-7xl mx-auto w-full flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-3">
            <div className="w-full lg:max-w-xl rounded-3xl bg-lib-paper/96 backdrop-blur-md border border-lib-line p-4 sm:p-5 shadow-2xl text-lib-ink">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-9 w-9 rounded-2xl text-white flex items-center justify-center shrink-0 ${activeSpot.accentClass}`}
                  >
                    <ActiveIcon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="lib-index-label text-xs font-bold text-lib-vermilion">
                      {activeSpot.tag}
                    </p>
                    <h3 className="text-sm sm:text-base font-extrabold text-lib-ink leading-snug">
                      {activeSpot.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    scrollEngine.scrollToStage(
                      activeSpot.jumpTarget.id,
                      activeSpot.jumpTarget.progress
                    )
                  }
                  className="hidden sm:inline-flex h-9 px-4 items-center gap-1.5 rounded-full bg-lib-ink text-lib-paper text-xs font-bold hover:bg-lib-cobalt transition-colors cursor-pointer shrink-0"
                >
                  <span>{activeSpot.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-lib-muted leading-relaxed mt-2.5">
                {activeSpot.body}
              </p>

              <button
                type="button"
                onClick={() =>
                  scrollEngine.scrollToStage(
                    activeSpot.jumpTarget.id,
                    activeSpot.jumpTarget.progress
                  )
                }
                className="sm:hidden mt-3 h-9 px-4 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-lib-ink text-lib-paper text-xs font-bold cursor-pointer"
              >
                <span>{activeSpot.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              {HOTSPOTS.map((spot) => {
                const isSelected = activeSpotId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveSpotId(spot.id)}
                    className={`h-10 px-4 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                      isSelected
                        ? 'bg-lib-gold text-lib-ink border-lib-gold shadow-md'
                        : 'bg-lib-ink/75 text-white border-white/25 hover:bg-lib-ink backdrop-blur-xs'
                    }`}
                  >
                    {spot.shortLabel}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => scrollEngine.scrollToStage('manifesto', 0.25)}
                aria-label="Lanjut ke Kenapa Lexora"
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full bg-lib-paper/90 text-lib-ink hover:bg-white cursor-pointer shrink-0"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
