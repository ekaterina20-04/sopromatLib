/**
 * Material with Young's modulus E (Pa).
 */
export interface Material {
  name: 'steel' | 'aluminum' | 'wood' | 'custom';
  E: number;
}
