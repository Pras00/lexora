'use client';

import { useCallback, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowRight, BookOpen, Compass, QrCode } from 'lucide-react';
import { useStage } from '@/hooks/use-stage';
import { scrollEngine } from '@/lib/scroll/engine';
import { roomChoreography } from './choreography';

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

export function ReadingRoomSection() {
  const [activeId, setActiveId] = useState<string>('literature');

  const resolveSurface = useCallback(
    (p: number) => (p >= 0.88 ? 'light' : 'dark'),
    []
  );

  const sectionRef = useStage<HTMLElement>({
    id: 'room',
    surface: 'dark',
    surfaceResolver: resolveSurface,
    damping: 14,
    choreography: roomChoreography,
  });

  const activeSpot = HOTSPOTS.find((h) => h.id === activeId) || HOTSPOTS[0];
  const ActiveIcon = activeSpot.icon;

  return (
    <section
      ref={sectionRef}
      id="section-room"
      className="runway-room relative z-20 bg-lib-ink text-lib-paper"
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* Full-Resolution HD Sunlit Library Reading Room with Gentle Depth Parallax */}
        <div className="room-bg-parallax absolute inset-0 z-0">
          <Image
            src="/landing/lexora-reading-room.jpg"
            alt="Di dalam Ruang Baca Perpustakaan Lexora"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-b from-lib-ink/60 via-lib-ink/10 to-lib-ink/65" />
        </div>

        {/* Interactive Overlay Stage */}
        <div
          className="relative z-10 h-full w-full pt-20 sm:pt-24 pb-5 sm:pb-7 px-5 sm:px-8 flex flex-col justify-between will-change-transform"
          style={{
            opacity: 'var(--rm-ui-o, 0)',
            transform: 'translate3d(0, var(--rm-ui-y, 18px), 0)',
          }}
        >
          {/* Top Welcoming Header */}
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

          {/* Interactive Spatial Hotspots anchored over the Illustrated Library Furniture */}
          <div className="relative flex-1 w-full max-w-7xl mx-auto">
            {HOTSPOTS.map((spot) => {
              const isSelected = activeId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveId(spot.id)}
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

          {/* Bottom Storybook Inspector Card + Hotspot Switcher Pills */}
          <div className="max-w-7xl mx-auto w-full flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-3">
            {/* Active Hotspot Storybook Card */}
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
                  aria-label="Loncat ke bagian terkait"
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

            {/* Quick Spot Switcher Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              {HOTSPOTS.map((spot) => {
                const isSelected = activeId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveId(spot.id)}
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
                aria-label="Lanjut ke halaman berikutnya"
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full bg-lib-paper/90 text-lib-ink hover:bg-white cursor-pointer shrink-0"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Smooth Soft Sky (#EEF1FF) Exit Sheet rising into Act 3 (Manifesto) */}
        <div
          aria-hidden="true"
          className="room-exit-sheet pointer-events-none absolute inset-0 z-20 bg-lib-sky"
        />
      </div>
    </section>
  );
}
