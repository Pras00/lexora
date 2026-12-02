import { css, easedRange, lerp } from '@/lib/scroll/math';
import type { ChoreographyResult } from '@/lib/scroll/engine';

/**
 * Act 2 (NEW) — Inside the Sunlit Library Reading Room with 3 Interactive Hotspots
 * 0.00 -> 0.16: Greeting & hotspots bloom smoothly inside the HD reading room
 * 0.16 -> 0.72: Dwell zone — gentle parallax depth walk-in while user explores the 3 hotspots
 * 0.76 -> 0.98: Soft Sky (#EEF1FF) rounded sheet rises gently into Act 3 (Manifesto)
 */
export function roomChoreography(p: number): ChoreographyResult {
  const uiIn = easedRange(p, 0.02, 0.16);
  const bgSc = lerp(1, 1.06, easedRange(p, 0, 0.85));
  const exitSheet = easedRange(p, 0.76, 0.98);

  const uiY = lerp(18, 0, uiIn);
  const exitY = lerp(102, 0, exitSheet);
  const exitRad = lerp(44, 0, easedRange(p, 0.9, 0.99));

  return {
    '--rm-bg-sc': css(bgSc),
    '--rm-ui-o': css(uiIn),
    '--rm-ui-y': `${css(uiY, 1)}px`,
    '--rm-exit-y': `${css(exitY, 2)}%`,
    '--rm-exit-rad': `${css(exitRad, 1)}px`,
  };
}
