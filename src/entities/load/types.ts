/**
 * Point load (force) at a position.
 */
export interface PointLoad {
  type: 'point';
  value: number;
  position: number;
  direction?: 'vertical' | 'horizontal';
}

/**
 * Distributed load on segment [start, end].
 */
export interface DistributedLoad {
  type: 'distributed';
  value: number;
  start: number;
  end: number;
  distribution?: 'uniform' | 'triangular';
}

/**
 * Concentrated moment at a position.
 */
export interface MomentLoad {
  type: 'moment';
  value: number;
  position: number;
}

export type Load = PointLoad | DistributedLoad | MomentLoad;
