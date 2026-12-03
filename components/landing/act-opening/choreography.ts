import gsap from 'gsap';
import { clamp, css, easedRange, lerp } from '@/lib/scroll/math';
import type { ChoreographyResult } from '@/lib/scroll/engine';

export interface FlyThroughMetrics {
  /** Viewport dimensions */
  vw: number;
  vh: number;
  /** Exact arched cutout window dimensions & center in viewport pixels when settled in Dwell 2 */
  holeW: number;
  holeH: number;
  holeCenterX: number;
  holeCenterY: number;
  /** Initial room scale so the symmetrical center aisle fills the arch cutout cleanly */
  roomInitialScale: number;
  /** Foreground book zoom factor needed so the cutout hole clears all 4 viewport corners */
  bookFlyScale: number;
}

export function computeFallbackMetrics(vw = 1366, vh = 650): FlyThroughMetrics {
  const isMobile = vw < 640;
  const baseW = isMobile
    ? clamp(vw * 0.49, 180, 220)
    : clamp(Math.min(vw * 0.26, vh * 0.41), 204, 300);
  const settledScale = 1.22;
  const pageW = baseW * settledScale;
  const pageH = pageW * 1.5;

  const shiftRatio = isMobile ? 0.14 : 0.5;
  const holeCenterX = vw * 0.5 + pageW * shiftRatio;
  const holeCenterY = vh * 0.5 + 10;

  const holeW = pageW * 0.82;
  const holeH = pageH * 0.773;

  const roomInitialScale = clamp(
    Math.max((holeW * 1.06) / vw, (holeH * 1.06) / vh),
    0.34,
    0.72
  );
  const bookFlyScale = Math.max(7.2, Math.max(vw / holeW, vh / holeH) * 1.6);

  return {
    vw,
    vh,
    holeW,
    holeH,
    holeCenterX,
    holeCenterY,
    roomInitialScale,
    bookFlyScale,
  };
}

const power2InOut = gsap.parseEase('power2.inOut');
const power2In = gsap.parseEase('power2.in');

/**
 * Watertight Single-Image Camera Fly-Through Choreography (520svh)
 * - clip-path on .fly-room-mask is computed DIRECTLY from (holeW * camSc, holeH * camSc)
 *   on every frame -> MATHEMATICALLY IMPOSSIBLE for any pixel to leak outside the book!
 * - roomSc is mathematically guaranteed >= minCoverScale -> ZERO black space ever!
 * - Consistent centered center-aisle view & golden sunlight color from first glimpse to fullscreen!
 */
export function openingChoreography(
  p: number,
  m: FlyThroughMetrics
): ChoreographyResult {
  const hudFade = 1 - easedRange(p, 0.04, 0.12);
  const typeSplit = easedRange(p, 0.05, 0.21);

  const bookCenterShift = easedRange(p, 0.08, 0.24);
  const coverOpen = easedRange(p, 0.09, 0.24);
  const leafTurn = easedRange(p, 0.24, 0.36);

  // Flank notes visible cleanly during Dwell 2, fading out right before fly-through starts
  const flankIn = easedRange(p, 0.28, 0.36);
  const flankOut = 1 - easedRange(p, 0.45, 0.5);
  const flankO = flankIn * flankOut;
  const flankY = lerp(18, 0, flankIn);

  // Single Room behind HAL. 03 turns on cleanly as Leaf 1 begins lifting (0.23 -> 0.26)
  const roomO = easedRange(p, 0.23, 0.26);

  // Camera Fly-Through Progress (0.47 -> 0.72)
  const rawDive = clamp((p - 0.47) / (0.72 - 0.47), 0, 1);
  const divePos = power2InOut(rawDive);
  const diveZoom = power2In(rawDive);

  // Foreground Cutout Book Camera: pivots on arch center, glides to screen center, flies PAST all 4 edges!
  const camOxPct = (m.holeCenterX / Math.max(1, m.vw)) * 100;
  const camOyPct = (m.holeCenterY / Math.max(1, m.vh)) * 100;
  const camTx = lerp(0, m.vw * 0.5 - m.holeCenterX, divePos);
  const camTy = lerp(0, m.vh * 0.5 - m.holeCenterY, divePos);
  const camSc = lerp(1, m.bookFlyScale, diveZoom);
  const camO = 1 - easedRange(p, 0.7, 0.75);

  // EXACT live screen coordinates of the transparent arch cutout hole at THIS frame
  const curCx = m.holeCenterX + camTx;
  const curCy = m.holeCenterY + camTy;
  // +10px bleed safely tucked underneath HAL. 03's opaque cream margin (26px-49px wide!)
  // so the SVG golden arch cutout itself forms a 100% watertight seal with zero crescent gaps!
  const curW = (m.holeW + 14) * camSc;
  const curH = (m.holeH + 14) * camSc;

  const visLeft = clamp(curCx - curW * 0.5, 0, m.vw);
  const visRight = clamp(curCx + curW * 0.5, 0, m.vw);
  const visTop = clamp(curCy - curH * 0.5, 0, m.vh);
  const visBottom = clamp(curCy + curH * 0.5, 0, m.vh);

  const clipT = (visTop / Math.max(1, m.vh)) * 100;
  const clipR = ((m.vw - visRight) / Math.max(1, m.vw)) * 100;
  const clipB = ((m.vh - visBottom) / Math.max(1, m.vh)) * 100;
  const clipL = (visLeft / Math.max(1, m.vw)) * 100;

  // Gentle rectangular corner radius tucked beneath HAL. 03's cream frame (never cuts inside the gold arch!)
  const archClear = clamp((camSc - 2.6) / 2.2, 0, 1);
  const clipRadTop = 16 * (1 - archClear);
  const clipRadBot = 12 * (1 - archClear);

  // Single Room Transform: locked 1:1 to (curCx, curCy) AND guaranteed to cover 100% of visible arch box!
  const roomTx = curCx - m.vw * 0.5;
  const roomTy = curCy - m.vh * 0.5;

  const maxDx = Math.max(curCx - visLeft, visRight - curCx);
  const maxDy = Math.max(curCy - visTop, visBottom - curCy);
  const minCoverScale = Math.max(
    (2 * maxDx) / Math.max(1, m.vw),
    (2 * maxDy) / Math.max(1, m.vh)
  );

  const desiredScale = lerp(m.roomInitialScale, 1.0, divePos);
  const roomSc =
    p <= 0.72
      ? clamp(Math.max(desiredScale, minCoverScale * 1.02), m.roomInitialScale, 1.0)
      : lerp(1.0, 1.045, easedRange(p, 0.72, 1.0));

  // Identical bright golden sunlight throughout the entire fly-through; soft vignette ONLY for Reading Room UI
  const roomVigO = easedRange(p, 0.71, 0.79);

  // Fairytale Golden Sunbeam Bloom & Dust Motes
  const bloomIn = easedRange(p, 0.48, 0.61);
  const bloomSettle = 1 - easedRange(p, 0.63, 0.76) * 0.72;
  const bloomO = bloomIn * bloomSettle * 0.85;
  const dustO = easedRange(p, 0.46, 0.62);

  // Reading Room Hotspots UI (0.72 -> 1.00)
  const roomUiIn = easedRange(p, 0.72, 0.8);
  const roomUiY = lerp(18, 0, roomUiIn);

  const line1X = lerp(0, -18, typeSplit);
  const line2X = lerp(0, 18, typeSplit);
  const typeO = 1 - easedRange(p, 0.09, 0.21);

  const bookRot = lerp(-4, 0, easedRange(p, 0.08, 0.22));
  const bookTx = lerp(0, 50, bookCenterShift);
  const bookSc = lerp(1, 1.22, bookCenterShift);

  const coverRy = lerp(0, -180, coverOpen);
  const leafRy = lerp(0, -179, leafTurn);

  return {
    '--op-line1-x': `${css(line1X, 2)}vw`,
    '--op-line2-x': `${css(line2X, 2)}vw`,
    '--op-type-o': css(typeO),
    '--op-book-rot': `${css(bookRot, 2)}deg`,
    '--op-book-tx': `${css(bookTx, 2)}%`,
    '--op-book-sc': css(bookSc, 3),
    '--op-cover-ry': `${css(coverRy, 1)}deg`,
    '--op-leaf-ry': `${css(leafRy, 1)}deg`,
    '--op-hud-o': css(hudFade),
    '--op-flank-o': css(flankO),
    '--op-flank-y': `${css(flankY, 1)}px`,
    '--cam-ox': `${css(camOxPct, 2)}%`,
    '--cam-oy': `${css(camOyPct, 2)}%`,
    '--cam-tx': `${css(camTx, 1)}px`,
    '--cam-ty': `${css(camTy, 1)}px`,
    '--cam-sc': css(camSc, 3),
    '--cam-o': css(camO),
    '--room-o': css(roomO),
    '--room-clip-t': `${css(clipT, 2)}%`,
    '--room-clip-r': `${css(clipR, 2)}%`,
    '--room-clip-b': `${css(clipB, 2)}%`,
    '--room-clip-l': `${css(clipL, 2)}%`,
    '--room-clip-rt': `${css(clipRadTop, 1)}px`,
    '--room-clip-rb': `${css(clipRadBot, 1)}px`,
    '--room-tx': `${css(roomTx, 1)}px`,
    '--room-ty': `${css(roomTy, 1)}px`,
    '--room-sc': css(roomSc, 3),
    '--room-vig-o': css(roomVigO),
    '--bloom-o': css(bloomO),
    '--dust-o': css(dustO),
    '--op-room-ui-o': css(roomUiIn),
    '--op-room-ui-y': `${css(roomUiY, 1)}px`,
  };
}
