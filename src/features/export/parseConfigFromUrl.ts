import type { BeamConfig } from '@/features/calculation';

/**
 * Parse beam config from URL query (e.g. after share link).
 */
export function parseConfigFromUrl(): BeamConfig | null {
  const params = new URLSearchParams(window.location.search);
  const compressed = params.get('c');
  if (!compressed) return null;
  try {
    const configStr = decodeURIComponent(atob(compressed));
    return JSON.parse(configStr) as BeamConfig;
  } catch {
    return null;
  }
}
