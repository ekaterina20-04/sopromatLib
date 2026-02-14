import type { BeamConfig } from '@/features/calculation';
import { MATERIALS } from '@/shared/config';

export interface ScenarioCard {
  id: string;
  title: string;
  description: string;
  config: BeamConfig;
}

/** Pre-built scenario configurations for the Scenarios page. */
export const SCENARIO_CONFIGS: ScenarioCard[] = [
  {
    id: 'bridge',
    title: 'Bridge under truck wheels',
    description:
      'Simple bridge span under concentrated wheel loads. Moment peaks between axles.',
    config: {
      type: 'simply-supported',
      length: 8,
      loads: [
        { type: 'point', value: 5000, position: 2.5, direction: 'vertical' },
        { type: 'point', value: 5000, position: 5.5, direction: 'vertical' },
      ],
      material: MATERIALS.steel,
    },
  },
  {
    id: 'chassis',
    title: 'Chassis rail under torsion',
    description:
      'Car chassis rail experiences bending from lateral loads during cornering.',
    config: {
      type: 'frame-g',
      length: 1.5,
      height: 0.5,
      loads: [
        { type: 'point', value: 2000, position: 1.5, direction: 'horizontal' },
      ],
      material: MATERIALS.steel,
    },
  },
  {
    id: 'rail',
    title: 'Rail under train wheel',
    description: 'Rail on sleepers approximated as simply supported beam.',
    config: {
      type: 'simply-supported',
      length: 0.6,
      loads: [
        { type: 'point', value: 150000, position: 0.3, direction: 'vertical' },
      ],
      material: MATERIALS.steel,
    },
  },
  {
    id: 'engine-mount',
    title: 'Engine mount bracket',
    description: 'Engine mount experiences weight and torque reaction.',
    config: {
      type: 'cantilever',
      length: 0.3,
      loads: [
        { type: 'point', value: 800, position: 0.3, direction: 'vertical' },
        { type: 'moment', value: 120, position: 0.15 },
      ],
      material: MATERIALS.steel,
    },
  },
  {
    id: 'bogie',
    title: 'Railway bogie axle',
    description:
      'Axle has overhanging sections beyond bearings. Negative moment above supports.',
    config: {
      type: 'overhang',
      length: 2,
      overhang: 0.4,
      loads: [
        { type: 'point', value: 60000, position: 0.4, direction: 'vertical' },
        { type: 'point', value: 60000, position: 2.4, direction: 'vertical' },
      ],
      material: MATERIALS.steel,
    },
  },
];
