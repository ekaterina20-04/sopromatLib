import type { BeamConfig } from '@/features/calculation';
import type { BeamResult } from '@/entities/diagram';

const LENGTH_TOLERANCE = 0.05;

/**
 * Returns contextual tooltip text for the current beam state (15 conditions).
 */
export function getContextualTooltip(config: BeamConfig, result: BeamResult | null): string | null {
  if (!config || !result) return null;
  const L = config.length;
  const loads = config.loads;
  const hasPoint = loads.some((l) => l.type === 'point');
  const pointAtCenter =
    hasPoint &&
    loads.filter((l) => l.type === 'point').every((p) => Math.abs(p.position - L / 2) < LENGTH_TOLERANCE);
  const hasDistributed = loads.some((l) => l.type === 'distributed');
  const hasTriangular = loads.some((l) => l.type === 'distributed' && l.distribution === 'triangular');
  const hasMoment = loads.some((l) => l.type === 'moment');
  const hasHorizontal = loads.some(
    (l) => l.type === 'point' && (l as { direction?: string }).direction === 'horizontal'
  );
  const noLoads = loads.length === 0;
  const isCantilever = config.type === 'cantilever';
  const isSimplySupported = config.type === 'simply-supported';
  const isOverhang = config.type === 'overhang';
  const isFrame = config.type === 'frame-g';
  const materialName = config.material?.name;
  const isWood = materialName === 'wood';
  const isSteel = materialName === 'steel';
  const E = config.material?.E ?? 210e9;

  if (noLoads) return 'No load → no deformation and internal forces.';
  if (isCantilever) return 'Maximum deflection always at free end.';
  if (isOverhang) return 'Cantilever section creates negative moment above support.';
  if (isFrame && hasHorizontal) return 'Axial force N appeared. Notice compression/tension.';
  if (isFrame) return 'Bending in column caused by moment from horizontal load.';
  if (pointAtCenter && isSimplySupported)
    return 'Moment diagram is symmetric and parabolic. Maximum under the force.';
  if (hasDistributed && !hasTriangular) return 'Moment diagram is cubic parabola. Maximum deflection at center.';
  if (hasTriangular) return 'Moment maximum shifted toward higher intensity side.';
  if (hasMoment) return 'M diagram has jump at moment application point.';
  if (!hasHorizontal && !isFrame) return 'Axial force N = 0 — beam works only in bending.';
  if (result.reactions && Object.keys(result.reactions).length > 0)
    return 'Sum of reactions equals total load — equilibrium satisfied.';
  if (hasPoint && isSimplySupported) {
    const p = loads.find((l) => l.type === 'point') as { position: number } | undefined;
    if (p && p.position < L * 0.3) return 'Closer force to support → smaller bending moment.';
  }
  if (E > 200e9) return 'Higher material stiffness → deflection decreased.';
  if (isWood && !isSteel) return 'Wood is softer → deflection larger for same load.';
  if (L >= 8) return 'Deflection grows proportionally to length cubed!';

  return null;
}
