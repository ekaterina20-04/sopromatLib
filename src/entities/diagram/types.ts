/**
 * Single point on a diagram (e.g. M, Q, N).
 */
export interface DiagramPoint {
  x: number;
  y: number;
}

/**
 * Full beam calculation result (discretized for plotting).
 */
export interface BeamResult {
  x: number[];
  M: number[];
  Q: number[];
  N?: number[];
  deformedY: number[];
  reactions: Record<string, number>;
  maxDeflection: number;
  maxDeflectionPosition: number;
}
