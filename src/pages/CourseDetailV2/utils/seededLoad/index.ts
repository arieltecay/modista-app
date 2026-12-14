import type { LoadStart } from './types';

/** With a seed for this id the page stays visible while the API loads; without one, the skeleton. */
export const getLoadStart = <T>(seed: T | null, seeded: boolean): LoadStart<T> =>
  seeded && seed ? { loading: false, course: seed } : { loading: true };

/** A failing API hides a seeded page: Google would see the error instead of the course (soft 404). */
export const getLoadError = (error: unknown, seeded: boolean): string | null => {
  if (seeded) return null;
  return error instanceof Error ? error.message : 'Error desconocido';
};
