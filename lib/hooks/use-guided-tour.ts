'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 15-second opt-in guided scrollytelling tour (inspired by WEFLASH Studio).
 * Runs ONLY when clicked by the user, and immediately yields on wheel, touch, or Escape.
 */
export function useGuidedTour(durationMs = 15500) {
  const [isTouring, setIsTouring] = useState(false);
  const rafRef = useRef<number | null>(null);

  const stopTour = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsTouring(false);
  }, []);

  const startTour = useCallback(() => {
    if (typeof window === 'undefined') return;
    stopTour();

    const startY = window.scrollY;
    const endY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const distance = endY - startY;
    if (distance <= 20) return;

    const scaledDuration = Math.max(
      4500,
      (distance / Math.max(1, endY)) * durationMs
    );
    const startTime = performance.now();
    setIsTouring(true);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / scaledDuration);
      // Gentle ease-in-out cubic so start and finish feel human
      const eased =
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY + distance * eased);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setIsTouring(false);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [durationMs, stopTour]);

  useEffect(() => {
    if (!isTouring) return;

    const onInterrupt = () => stopTour();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stopTour();
    };

    window.addEventListener('wheel', onInterrupt, { passive: true });
    window.addEventListener('touchstart', onInterrupt, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onInterrupt);
      window.removeEventListener('touchstart', onInterrupt);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isTouring, stopTour]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return { isTouring, startTour, stopTour };
}
