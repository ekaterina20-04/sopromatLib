import type { Material } from '@/entities/material';

/** Predefined materials (E in Pa). */
export const MATERIALS: Record<string, Material> = {
  steel: { name: 'steel', E: 210e9 },
  aluminum: { name: 'aluminum', E: 70e9 },
  wood: { name: 'wood', E: 12e9 },
  custom: { name: 'custom', E: 210e9 },
};

export const MATERIAL_NAMES = ['steel', 'aluminum', 'wood', 'custom'] as const;
