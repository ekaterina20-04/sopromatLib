import type { BeamConfig } from '@/features/calculation';

/**
 * Encode beam config into URL query string (client-side only).
 */
export function generateShareUrl(config: BeamConfig): string {
  const configStr = JSON.stringify(config);
  const compressed = btoa(encodeURIComponent(configStr));
  return `${window.location.origin}/calculator?c=${compressed}`;
}
