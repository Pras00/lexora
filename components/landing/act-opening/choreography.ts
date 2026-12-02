import { css, easedRange, lerp } from '@/lib/scroll/math';
import type { ChoreographyResult } from '@/lib/scroll/engine';

/**
 * Act 1 — Center-Shifted 3D Multi-Page Opening Book + Zero-Blur Clip-Path HD Portal
 * 0.00 -> 0.12: Dwell 1 — "Buka dunia / lewat [LEXORA BOOK] buku." + bottom CTAs
 * 0.12 -> 0.48: Book straightens & shifts right (+50%) so open 2-page spread sits DEAD CENTER!
 *               Hardcover + 2 cream pages flip open with staggered delays. Curated flank notes bloom.
 * 0.50 -> 0.94: Zero-blur full-res HD Reading Room layer expands via clip-path from right page to 100% fullscreen!
 */
export function openingChoreography(p: number): ChoreographyResult {
  const hudFade = 1 - easedRange(p, 0.06, 0.18);
  const typeSplit = easedRange(p, 0.08, 0.34);

  // Center-shifting 3D multi-page opening
  const bookCenterShift = easedRange(p, 0.12, 0.44);
  const coverOpen = easedRange(p, 0.14, 0.44);
  const page1Open = easedRange(p, 0.2, 0.48);
  const page2Open = easedRange(p, 0.25, 0.52);

  // Flank editorial notes appear while book is open, then fade cleanly before portal expands
  const flankIn = easedRange(p, 0.28, 0.42);
  const flankOut = 1 - easedRange(p, 0.52, 0.64);
  const flankO = flankIn * flankOut;
  const flankY = lerp(18, 0, flankIn);

  // Zero-blur HD Clip-Path Portal expanding from the open right page to full viewport
  const portalFadeIn = easedRange(p, 0.48, 0.56);
  const portalExpand = easedRange(p, 0.54, 0.92);

  const line1X = lerp(0, -18, typeSplit);
  const line2X = lerp(0, 18, typeSplit);
  const typeO = 1 - easedRange(p, 0.12, 0.34);

  const bookRot = lerp(-4, 0, easedRange(p, 0.1, 0.32));
  const bookTx = lerp(0, 50, bookCenterShift);
  const bookSc = lerp(1, 1.08, bookCenterShift);

  const coverRy = lerp(0, -178, coverOpen);
  const page1Ry = lerp(0, -174, page1Open);
  const page2Ry = lerp(0, -170, page2Open);

  // Clip-path inset starts right over the centered right-hand open page and opens to 0% 0% 0% 0%
  const pTop = lerp(21, 0, portalExpand);
  const pRight = lerp(24, 0, portalExpand);
  const pBottom = lerp(21, 0, portalExpand);
  const pLeft = lerp(50, 0, portalExpand);
  const pRad = lerp(16, 0, portalExpand);
  const pSc = lerp(1.09, 1, portalExpand);

  return {
    '--op-line1-x': `${css(line1X, 2)}vw`,
    '--op-line2-x': `${css(line2X, 2)}vw`,
    '--op-type-o': css(typeO),
    '--op-book-rot': `${css(bookRot, 2)}deg`,
    '--op-book-tx': `${css(bookTx, 2)}%`,
    '--op-book-sc': css(bookSc),
    '--op-cover-ry': `${css(coverRy, 1)}deg`,
    '--op-page1-ry': `${css(page1Ry, 1)}deg`,
    '--op-page2-ry': `${css(page2Ry, 1)}deg`,
    '--op-hud-o': css(hudFade),
    '--op-flank-o': css(flankO),
    '--op-flank-y': `${css(flankY, 1)}px`,
    '--op-portal-o': css(portalFadeIn),
    '--op-portal-top': `${css(pTop, 2)}%`,
    '--op-portal-right': `${css(pRight, 2)}%`,
    '--op-portal-bottom': `${css(pBottom, 2)}%`,
    '--op-portal-left': `${css(pLeft, 2)}%`,
    '--op-portal-rad': `${css(pRad, 1)}px`,
    '--op-portal-sc': css(pSc),
  };
}
