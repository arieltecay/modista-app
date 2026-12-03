import type { AutoplayState } from './types';

/** Cada cuánto avanza el carrusel (la primera vez, contado desde que llegan las slides). */
export const AUTOPLAY_DELAY_MS = 6000;

/**
 * No espera una interacción: todas las slides usan la caja del hero, y el LCP
 * solo cambia si aparece un elemento más grande (lo controla el test de tamaño).
 */
export const canAutoplay = ({ slideCount, paused, reducedMotion, hidden }: AutoplayState): boolean =>
  slideCount > 1 && !paused && !reducedMotion && !hidden;

export const nextSlideIndex = (current: number, total: number): number => (current + 1) % total;
