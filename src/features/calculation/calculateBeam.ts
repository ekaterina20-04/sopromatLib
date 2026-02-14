import type { BeamResult } from '@/entities/diagram';
import type { Load, PointLoad, DistributedLoad, MomentLoad } from '@/entities/load';
import { DIAGRAM_POINTS, DEFAULT_I } from '@/shared/config';
import { linspace } from '@/shared/lib';
import type { BeamConfig } from './types';

const I = DEFAULT_I;

/**
 * Discretize beam into n points and compute M, Q, N, deflection for cantilever.
 */
function cantilever(
  L: number,
  loads: Load[],
  E: number
): Omit<BeamResult, 'N'> & { N?: number[] } {
  const pointLoads = loads.filter((l): l is PointLoad => l.type === 'point');
  const distLoads = loads.filter((l): l is DistributedLoad => l.type === 'distributed');
  const momentLoads = loads.filter((l): l is MomentLoad => l.type === 'moment');

  const verticalForces = pointLoads.filter((p) => p.direction !== 'horizontal').map((p) => p.value);
  const R = verticalForces.reduce((s, f) => s + f, 0);
  const M_fixed =
    pointLoads
      .filter((p) => p.direction !== 'horizontal')
      .reduce((s, p) => s + p.value * (L - p.position), 0) -
    momentLoads.reduce((s, m) => s + m.value, 0) +
    distLoads.reduce((s, d) => {
        const a = d.start;
        const b = d.end;
        const q = d.value;
        if (d.distribution === 'triangular') {
          return s + (q * (b - a) * (2 * L - a - b)) / 2;
        }
        return s + (q * (b - a) * (L - (a + b) / 2));
      }, 0);

  const x = linspace(0, L, DIAGRAM_POINTS);
  const M = x.map((xi) => {
    let m = -M_fixed;
    for (const p of pointLoads) {
      if (p.direction === 'horizontal') continue;
      if (xi >= p.position) m += p.value * (xi - p.position);
    }
    for (const d of distLoads) {
      if (xi <= d.start) continue;
      const a = d.start;
      const b = d.end;
      const q = d.value;
      if (d.distribution === 'triangular') {
        const span = b - a;
        if (xi <= b) {
          const t = (xi - a) / span;
          m += (q * span * (xi - a) * (1 - t / 2)) / 2;
        } else {
          m += (q * span * (2 * xi - a - b)) / 2;
        }
      } else {
        const segEnd = Math.min(xi, b);
        m += q * (segEnd - a) * (xi - (a + segEnd) / 2);
      }
    }
    for (const m0 of momentLoads) {
      if (xi >= m0.position) m += m0.value;
    }
    return m;
  });
  const Q = x.map((xi) => {
    let q = 0;
    for (const p of pointLoads) {
      if (p.direction === 'horizontal') continue;
      if (xi >= p.position) q -= p.value;
    }
    for (const d of distLoads) {
      if (xi <= d.start) continue;
      const a = d.start;
      const b = d.end;
      const qVal = d.value;
      if (d.distribution === 'triangular') {
        if (xi <= b) q -= (qVal * (xi - a) * (xi - a)) / (2 * (b - a));
        else q -= (qVal * (b - a)) / 2;
      } else {
        q -= qVal * (Math.min(xi, b) - a);
      }
    }
    return q;
  });

  const deformedY = x.map((xi) => {
    let v = 0;
    const EI = E * I;
    for (const p of pointLoads) {
      if (p.direction === 'horizontal') continue;
      const a = p.position;
      const F = p.value;
      if (xi <= a) {
        v += (F / (6 * EI)) * (3 * a * xi * xi - xi * xi * xi);
      } else {
        v += (F / (6 * EI)) * (3 * a * xi * xi - xi * xi * xi - 3 * a * a * (xi - a) - (xi - a) ** 3);
      }
    }
    for (const m0 of momentLoads) {
      const a = m0.position;
      const M0 = m0.value;
      if (xi <= a) v += (M0 / (2 * EI)) * xi * xi;
      else v += (M0 / (2 * EI)) * (2 * a * xi - a * a);
    }
    for (const d of distLoads) {
      const a = d.start;
      const b = d.end;
      const q = d.value;
      if (xi <= a) continue;
      if (d.distribution === 'triangular') {
        const span = b - a;
        if (xi <= b) {
          const t = (xi - a) / span;
          v += (q / (EI * 24 * span)) * (xi - a) ** 3 * (4 - t);
        } else {
          v += (q * span / (24 * EI)) * (4 * xi * (xi - a - b / 2) - (xi - a) ** 2 - (b * b) / 4);
        }
      } else {
        const seg = Math.min(xi, b) - a;
        const xmid = a + seg / 2;
        v += (q / (24 * EI)) * (xi - xmid) ** 2 * seg * (2 * (xi - xmid) ** 2 + seg * seg);
      }
    }
    return v;
  });

  const maxDeflection = Math.max(...deformedY.map(Math.abs));
  const maxDeflectionPosition = deformedY.reduce(
    (best, v, i) => (Math.abs(v) > Math.abs(deformedY[best]) ? i : best),
    0
  );

  return {
    x,
    M,
    Q,
    deformedY,
    reactions: { R, M_fixed },
    maxDeflection,
    maxDeflectionPosition: x[maxDeflectionPosition],
  };
}

/**
 * Simply supported beam: reactions and internal forces.
 */
function simplySupported(L: number, loads: Load[], E: number): Omit<BeamResult, 'N'> {
  const pointLoads = loads.filter((l): l is PointLoad => l.type === 'point');
  const distLoads = loads.filter((l): l is DistributedLoad => l.type === 'distributed');
  const momentLoads = loads.filter((l): l is MomentLoad => l.type === 'moment');

  const totalVertical =
    pointLoads
      .filter((p) => p.direction !== 'horizontal')
      .reduce((s, p) => s + p.value, 0) +
    distLoads.reduce((s, d) => s + d.value * (d.end - d.start) * (d.distribution === 'triangular' ? 0.5 : 1), 0);
  const momentAboutLeft =
    pointLoads
      .filter((p) => p.direction !== 'horizontal')
      .reduce((s, p) => s + p.value * p.position, 0) +
    distLoads.reduce((s, d) => {
      const a = d.start;
      const b = d.end;
      const q = d.value;
      if (d.distribution === 'triangular') return s + (q * (b - a) * (a + (b - a) * 2 / 3)) / 2;
      return s + q * (b - a) * (a + (b - a) / 2);
    }, 0) +
    momentLoads.reduce((s, m) => s + m.value, 0);
  const R2 = momentAboutLeft / L;
  const R1 = totalVertical - R2;

  const x = linspace(0, L, DIAGRAM_POINTS);
  const M = x.map((xi) => {
    let m = R1 * xi;
    for (const p of pointLoads) {
      if (p.direction === 'horizontal') continue;
      if (xi > p.position) m -= p.value * (xi - p.position);
    }
    for (const d of distLoads) {
      if (xi <= d.start) continue;
      const a = d.start;
      const b = d.end;
      const q = d.value;
      if (d.distribution === 'triangular') {
        const span = b - a;
        if (xi <= b) {
          const t = (xi - a) / span;
          m -= (q * (xi - a) * (xi - a) * (1 - t / 3)) / 2;
        } else {
          m -= (q * span * (2 * xi - a - b)) / 2;
        }
      } else {
        const segEnd = Math.min(xi, b);
        m -= q * (segEnd - a) * (xi - (a + segEnd) / 2);
      }
    }
    for (const m0 of momentLoads) {
      if (xi > m0.position) m += m0.value;
    }
    return m;
  });
  const Q = x.map((xi) => {
    let q = R1;
    for (const p of pointLoads) {
      if (p.direction === 'horizontal') continue;
      if (xi >= p.position) q -= p.value;
    }
    for (const d of distLoads) {
      if (xi <= d.start) continue;
      const a = d.start;
      const b = d.end;
      const qVal = d.value;
      if (d.distribution === 'triangular') {
        if (xi <= b) q -= (qVal * (xi - a) * (xi - a)) / (2 * (b - a));
        else q -= (qVal * (b - a)) / 2;
      } else {
        q -= qVal * (Math.min(xi, b) - a);
      }
    }
    return q;
  });

  const EI = E * I;
  const deformedY = x.map((xi) => {
    let v = 0;
    for (const p of pointLoads) {
      if (p.direction === 'horizontal') continue;
      const a = p.position;
      const F = p.value;
      if (xi <= a) {
        v += (F * (L - a) * xi / (6 * EI * L)) * (L * L - (L - a) * (L - a) - xi * xi);
      } else {
        v += (F * a * (L - xi) / (6 * EI * L)) * (L * L - a * a - (L - xi) * (L - xi));
      }
    }
    for (const d of distLoads) {
      const a = d.start;
      const b = d.end;
      const q = d.value;
      if (xi < a) continue;
      const span = b - a;
      if (d.distribution === 'triangular') {
        if (xi <= b) {
          v += (q / (360 * EI * L * span)) * (xi - a) ** 3 * (10 * L - 5 * a - 5 * xi - 3 * (xi - a));
        } else {
          v += (q * span / (360 * EI * L)) * (30 * L * xi * xi - 10 * xi * xi * xi - 15 * (a + b) * xi * xi - 3 * span * span * span);
        }
      } else {
        const seg = Math.min(xi, b) - a;
        const xc = a + seg / 2;
        v += (q * seg / (24 * EI * L)) * (2 * L * xi * xi * xi - xi * xi * xi * xi - 2 * L * xc * xc * xc + xc * xc * xc * xc);
      }
    }
    for (const m0 of momentLoads) {
      const a = m0.position;
      const M0 = m0.value;
      if (xi <= a) v += (M0 * xi / (6 * EI * L)) * (L * L - 3 * a * a - xi * xi);
      else v += (M0 / (6 * EI * L)) * (3 * a * a * xi - a * a * a - xi * xi * xi + L * L * (xi - a));
    }
    return v;
  });

  const maxDeflection = Math.max(...deformedY.map(Math.abs));
  const maxIdx = deformedY.reduce((best, v, i) => (Math.abs(v) > Math.abs(deformedY[best]) ? i : best), 0);

  return {
    x,
    M,
    Q,
    deformedY,
    reactions: { R1, R2 },
    maxDeflection,
    maxDeflectionPosition: x[maxIdx],
  };
}

/**
 * Overhanging beam: span L, overhang c, force at L+d (d ≤ c).
 */
function overhang(
  L: number,
  overhangC: number,
  loads: Load[],
  _E: number
): Omit<BeamResult, 'N'> {
  const pointLoads = loads.filter((l): l is PointLoad => l.type === 'point');
  const x = linspace(0, L + overhangC, DIAGRAM_POINTS);
  let R_A = 0;
  let R_B = 0;
  for (const p of pointLoads) {
    if (p.direction === 'horizontal') continue;
    const d = p.position - L;
    R_B += (p.value * (L + d)) / L;
    R_A -= (p.value * d) / L;
  }
  const M = x.map((xi) => {
    if (xi <= L) return R_A * xi;
    let m = R_A * L;
    for (const p of pointLoads) {
      if (p.direction === 'horizontal') continue;
      if (xi > p.position) m -= p.value * (xi - p.position);
    }
    return m;
  });
  const Q = x.map((xi) => {
    if (xi <= L) return R_A;
    let q = R_A;
    for (const p of pointLoads) {
      if (p.direction === 'horizontal') continue;
      if (xi >= p.position) q -= p.value;
    }
    return q;
  });
  const deformedY = x.map(() => 0);
  const maxDeflection = 0;
  const maxDeflectionPosition = L / 2;
  return {
    x,
    M,
    Q,
    deformedY,
    reactions: { R_A, R_B },
    maxDeflection,
    maxDeflectionPosition,
  };
}

/**
 * Simple G-frame: column height H, beam length L, horizontal F at beam end.
 */
function frameG(
  L: number,
  _heightH: number,
  loads: Load[],
  _E: number
): BeamResult {
  const pointLoads = loads.filter((l): l is PointLoad => l.type === 'point');
  const F = pointLoads.find((p) => p.direction === 'horizontal')?.value ?? 0;
  const xBeam = linspace(0, L, DIAGRAM_POINTS);
  const M_beam = xBeam.map((xi) => F * (L - xi));
  const x = [...xBeam];
  const M = [...M_beam];
  const Q = xBeam.map(() => 0);
  const N = xBeam.map(() => -F);
  const deformedY = x.map(() => 0);
  return {
    x,
    M,
    Q,
    N,
    deformedY,
    reactions: { N_column: F, M_base: F * L },
    maxDeflection: 0,
    maxDeflectionPosition: 0,
  };
}

/**
 * Compute beam internal forces and deflection (client-side, analytical).
 * Returns discretized arrays for plotting (M, Q, N, deformed shape).
 */
export function calculateBeam(config: BeamConfig): BeamResult {
  const { type, length: L, loads, material } = config;
  const E = material.E;
  const overhangC = config.overhang ?? 0;
  const heightH = config.height ?? 1;

  if (type === 'cantilever') {
    return cantilever(L, loads, E) as BeamResult;
  }
  if (type === 'simply-supported') {
    return simplySupported(L, loads, E) as BeamResult;
  }
  if (type === 'overhang') {
    return overhang(L, overhangC, loads, E) as BeamResult;
  }
  return frameG(L, heightH, loads, E);
}
