import { css, easedRange, lerp } from '@/lib/scroll/math';
import type { ChoreographyResult } from '@/lib/scroll/engine';

/**
 * Act 3 — Pinned Horizontal Panoramic Bookshelf + Stepped Bookmark Curtain Wipe
 * 0.00 -> 0.08: Dwell 1 — Bookshelf enters calmly
 * 0.08 -> 0.80: Smooth horizontal pan across 8 real Lexora books
 * 0.82 -> 0.98: Stepped bookmark-notched dark ink curtain wipes right-to-left into Act 4
 */
export function shelfChoreography(p: number): ChoreographyResult {
  const pan = easedRange(p, 0.06, 0.8);
  const curtain = easedRange(p, 0.82, 0.98);
  const curtainX = lerp(106, 0, curtain);

  return {
    '--shelf-pan': css(pan, 4),
    '--shelf-bar': `${css(pan * 100, 1)}%`,
    '--shelf-curtain-x': `${css(curtainX, 2)}%`,
  };
}
