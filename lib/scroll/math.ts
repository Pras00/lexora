export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function smoothstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function power2In(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x;
}

export function power2InOut(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export function rangeProgress(v: number, start: number, end: number): number {
  if (end <= start) return v >= end ? 1 : 0;
  return clamp((v - start) / (end - start), 0, 1);
}

export function easedRange(v: number, start: number, end: number): number {
  return smoothstep(rangeProgress(v, start, end));
}

export function css(v: number, decimals = 3): string {
  return v.toFixed(decimals);
}
