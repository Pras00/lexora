'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Square } from 'lucide-react';
import { LexoraLogo } from '@/components/shared/LexoraLogo';
import { UserMenu } from '@/components/layout/UserMenu';
import { scrollEngine, type ActiveStageState } from '@/lib/scroll/engine';
import type { LandingUser } from './types';

interface LandingNavbarProps {
  user: LandingUser | null;
  reducedMotion: boolean;
  isTouring: boolean;
  onStopTour: () => void;
}

const NAV_CHAPTERS = [
  { id: 'opening', label: 'Ruang Baca', progress: 0.78 },
  { id: 'manifesto', label: 'Kenapa Lexora', progress: 0.45 },
  { id: 'shelf', label: 'Rak Koleksi', progress: 0.25 },
  { id: 'phone', label: 'Cara Pinjam', progress: 0.2 },
  { id: 'close', label: 'Keanggotaan', progress: 0 },
];

function getHeaderSurfaceClass(
  isDark: boolean,
  isRoomDark: boolean,
  scrolled: boolean
): string {
  if (isDark) {
    return isRoomDark
      ? 'bg-lib-ink/75 text-lib-paper border-b border-lib-line-dark backdrop-blur-md'
      : 'bg-lib-cobalt/90 text-lib-paper border-b border-lib-line-dark backdrop-blur-md';
  }
  return scrolled
    ? 'bg-lib-paper/92 text-lib-ink border-b border-lib-line backdrop-blur-md'
    : 'bg-lib-paper/0 text-lib-ink border-b border-transparent';
}

function getChapterLinkClass(isDark: boolean, isActive: boolean): string {
  if (isDark) {
    return isActive
      ? 'text-lib-paper'
      : 'text-lib-paper/65 hover:text-lib-paper';
  }
  return isActive
    ? 'text-lib-vermilion'
    : 'text-lib-muted hover:text-lib-ink';
}

export function LandingNavbar({
  user,
  reducedMotion,
  isTouring,
  onStopTour,
}: Readonly<LandingNavbarProps>) {
  const [stageState, setStageState] = useState<ActiveStageState>({
    id: 'opening',
    surface: 'light',
    scrolled: false,
    pageProgress: 0,
  });

  useEffect(() => {
    if (reducedMotion) return;
    return scrollEngine.subscribePolarity((next) => {
      setStageState(next);
    });
  }, [reducedMotion]);

  const isDark = !reducedMotion && stageState.surface === 'dark';

  const handleJump = (id: string, progress: number) => {
    if (isTouring) onStopTour();
    if (reducedMotion) {
      document.getElementById(`section-${id}`)?.scrollIntoView({
        behavior: 'smooth',
      });
      return;
    }
    scrollEngine.scrollToStage(id, progress);
  };

  const isRoomDark =
    !reducedMotion &&
    stageState.surface === 'dark' &&
    (stageState.id === 'room' || stageState.id === 'opening');

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 h-16 transition-colors duration-300 ${getHeaderSurfaceClass(isDark, isRoomDark, stageState.scrolled)}`}
    >
      <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-lib-vermilion rounded-lg"
          aria-label="Beranda Lexora"
        >
          <LexoraLogo size="md" variant={isDark ? 'inverted' : 'default'} />
        </Link>

        {/* Center Editorial Chapter Links */}
        <nav
          aria-label="Babak cerita Lexora"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_CHAPTERS.map((item) => {
            const isActive = !reducedMotion && stageState.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id, item.progress)}
                className={`text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer py-1 ${getChapterLinkClass(isDark, isActive)}`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions (FinalFinal-inspired hollow dot CTA + Tour Stop pill if active) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isTouring && (
            <button
              type="button"
              onClick={onStopTour}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-full bg-lib-vermilion text-white text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity"
            >
              <Square className="w-3 h-3 fill-current" />
              <span className="hidden sm:inline">Hentikan Tur</span>
            </button>
          )}

          {user ? (
            <UserMenu
              user={{
                id: user.id,
                email: user.email,
                user_metadata: user.user_metadata,
                profile: user.profile,
              }}
            />
          ) : (
            <>
              <Link
                href="/login"
                className={`h-10 px-3.5 inline-flex items-center justify-center text-sm font-semibold rounded-full transition-colors ${
                  isDark
                    ? 'text-lib-paper/85 hover:text-lib-paper hover:bg-white/10'
                    : 'text-lib-muted hover:text-lib-ink hover:bg-lib-stone/70'
                }`}
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className={`h-10 px-4.5 inline-flex items-center justify-center gap-2 text-sm font-bold rounded-full border transition-all active:scale-95 ${
                  isDark
                    ? 'bg-lib-paper text-lib-ink border-lib-paper hover:bg-white'
                    : 'bg-lib-ink text-lib-paper border-lib-ink hover:bg-lib-cobalt hover:border-lib-cobalt'
                }`}
              >
                <span>Daftar</span>
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full border-2 ${
                    isDark ? 'border-lib-vermilion' : 'border-lib-gold'
                  }`}
                />
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Subtle Bookmark Ribbon Reading Progress Hairline */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 h-0.5 bg-transparent pointer-events-none"
        >
          <div
            className="h-full bg-lib-vermilion transition-transform duration-150 origin-left"
            style={{ transform: `scaleX(${stageState.pageProgress})` }}
          />
        </div>
      )}
    </header>
  );
}
