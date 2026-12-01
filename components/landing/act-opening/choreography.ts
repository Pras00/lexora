import { css, easedRange, lerp } from '@/lib/scroll/math';
import type { ChoreographyResult } from '@/lib/scroll/engine';

/**
 * Act 1 — Gigantic Sunlit Hero + Oversized 3D Opening Book + Vibrant Sky Sheet Takeover
 * 0.00 -> 0.14: Dwell 1 — Gigantic headline, organic gold brush stroke, oversized 3-book stage
 * 0.14 -> 0.58: Side companion books glide out, center hardcover opens in 3D (-136deg) revealing Bookplate
 * 0.64 -> 0.96: Soft Sky Periwinkle rounded sheet rises with gigantic headline + colorful book spine row
 */
export function openingChoreography(p: number): ChoreographyResult {
  const hudFade = 1 - easedRange(p, 0.1, 0.28);
  const drift = easedRange(p, 0.14, 0.56);
  const open = easedRange(p, 0.16, 0.56);
  const sheetRise = easedRange(p, 0.64, 0.96);

  const line1X = lerp(0, -6, drift);
  const line2X = lerp(0, 6, drift);
  const typeO = 1 - easedRange(p, 0.34, 0.62) * 0.45;

  const bookRot = lerp(-6, 0, open);
  const bookSc = lerp(1, 1.08, open);
  const coverRy = lerp(0, -136, easedRange(p, 0.2, 0.58));

  const sheetY = lerp(102, 0, sheetRise);
  const sheetRad = lerp(44, 0, easedRange(p, 0.85, 0.98));

  return {
    '--op-line1-x': `${css(line1X, 2)}vw`,
    '--op-line2-x': `${css(line2X, 2)}vw`,
    '--op-type-o': css(typeO),
    '--op-brush-off': css(easedRange(p, 0.0, 0.16) * 0.05),
    '--op-book-rot': `${css(bookRot, 2)}deg`,
    '--op-book-sc': css(bookSc),
    '--op-cover-ry': `${css(coverRy, 1)}deg`,
    '--op-side-spread': css(open),
    '--op-hud-o': css(hudFade),
    '--op-sheet-y': `${css(sheetY, 2)}%`,
    '--op-sheet-rad': `${css(sheetRad, 1)}px`,
  };
}
