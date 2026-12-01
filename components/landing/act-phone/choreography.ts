import { css, easedRange, lerp } from '@/lib/scroll/math';
import type { ChoreographyResult } from '@/lib/scroll/engine';

/**
 * Act 4 — Snapa-Inspired Pinned Centered Lexora Member Phone + Expanding Stepper
 * 0.00 -> 0.14: Phone settles upright into the dark studio frame
 * 0.14 -> 0.96: Inner smartphone reel scrubs smoothly across 4 real Lexora app steps
 */
export function phoneChoreography(p: number): ChoreographyResult {
  const enter = easedRange(p, 0.0, 0.14);
  const enterY = lerp(26, 0, enter);
  const tilt = lerp(7, 0, enter);

  const step = getPhoneStep(p);
  const targetPct = -step * 25;
  const barPct = easedRange(p, 0.08, 0.94) * 100;

  return {
    '--ph-enter-o': css(enter),
    '--ph-enter-y': `${css(enterY, 1)}px`,
    '--ph-tilt': `${css(tilt, 2)}deg`,
    '--ph-screen-y': `${targetPct}%`,
    '--ph-bar': `${css(barPct, 1)}%`,
  };
}

export function getPhoneStep(p: number): number {
  if (p < 0.34) return 0;
  if (p < 0.58) return 1;
  if (p < 0.8) return 2;
  return 3;
}
