import { css, easedRange, lerp } from '@/lib/scroll/math';
import type { ChoreographyResult } from '@/lib/scroll/engine';

/**
 * Act 2 — Gigantic Reading Illumination + Scroll-Drawn Organic Brush Underlines + Genre Drum
 * Zero mechanical lines; organic brush strokes draw underneath key phrases on scroll.
 */
export function manifestoChoreography(p: number): ChoreographyResult {
  const w0 = lerp(0.36, 1, easedRange(p, 0.0, 0.14));
  const w1 = lerp(0.24, 1, easedRange(p, 0.12, 0.28));
  const w2 = lerp(0.24, 1, easedRange(p, 0.28, 0.46));
  const w3 = lerp(0.24, 1, easedRange(p, 0.46, 0.64));
  const w4 = lerp(0.24, 1, easedRange(p, 0.64, 0.8));

  // Hand-drawn SVG brush strokes draw from strokeDashoffset 1 -> 0
  const u1 = 1 - easedRange(p, 0.3, 0.5);
  const u2 = 1 - easedRange(p, 0.66, 0.84);

  const drumIn = easedRange(p, 0.38, 0.58);
  const drumY = lerp(20, 0, drumIn);

  return {
    '--man-w0': css(w0),
    '--man-w1': css(w1),
    '--man-w2': css(w2),
    '--man-w3': css(w3),
    '--man-w4': css(w4),
    '--man-u1': css(u1),
    '--man-u2': css(u2),
    '--man-drum-o': css(drumIn),
    '--man-drum-y': `${css(drumY, 1)}px`,
  };
}

export function getGenreDrumIndex(p: number): number {
  if (p < 0.55) return 0;
  if (p < 0.72) return 1;
  if (p < 0.86) return 2;
  return 3;
}
