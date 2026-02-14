/**
 * Linear interpolation between a and b at t in [0,1].
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Create array of n evenly spaced values from 0 to L.
 */
export function linspace(start: number, end: number, n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(start + (end - start) * (i / (n - 1 || 1)));
  }
  return out;
}
