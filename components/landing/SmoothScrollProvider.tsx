'use client';

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { scrollEngine } from '@/lib/scroll/engine';

interface SmoothScrollProviderProps {
  enabled: boolean;
  children: ReactNode;
}

/**
 * Awwwards-grade inertial smooth scrolling powered by Lenis + GSAP Ticker.
 * Eliminates choppy Windows mouse-wheel notches while keeping native touch scroll natural.
 */
export function SmoothScrollProvider({
  enabled,
  children,
}: SmoothScrollProviderProps) {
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

    const tickLenis = (timeSeconds: number) => {
      lenis.raf(timeSeconds * 1000);
    };

    gsap.ticker.add(tickLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickLenis);
      lenis.off('scroll', onLenisScroll);
      scrollEngine.setLenis(null);
      lenis.destroy();
    };
  }, [enabled]);

  return <>{children}</>;
}
