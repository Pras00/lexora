'use client';

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import { scrollEngine } from '@/lib/scroll/engine';

interface SmoothScrollProviderProps {
  readonly enabled: boolean;
  readonly children: ReactNode;
}

/**
 * Inertial smooth scrolling powered by Lenis + native requestAnimationFrame.
 */
export function SmoothScrollProvider({
  enabled,
  children,
}: Readonly<SmoothScrollProviderProps>) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: false,
    });

    scrollEngine.setLenis(lenis);

    const onLenisScroll = () => {
      scrollEngine.notifyScroll();
    };
    lenis.on('scroll', onLenisScroll);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.off('scroll', onLenisScroll);
      scrollEngine.setLenis(null);
      lenis.destroy();
    };
  }, [enabled]);

  return <>{children}</>;
}
