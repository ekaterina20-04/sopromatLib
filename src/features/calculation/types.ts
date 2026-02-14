import type { Load } from '@/entities/load';
import type { Material } from '@/entities/material';
import type { BeamType } from '@/entities/beam';

/**
 * Full beam configuration for calculation.
 */
export interface BeamConfig {
  type: BeamType;
  length: number;
  overhang?: number;
  height?: number;
  loads: Load[];
  material: Material;
}
