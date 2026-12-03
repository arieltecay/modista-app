import type { AutoplayState } from './types';

/** Cada cuánto avanza el carrusel. */
export const AUTOPLAY_DELAY_MS = 6000;

/**
 * El autoplay espera la primera interacción: hasta entonces el navegador sigue
 * eligiendo el LCP, y una slide nueva en pantalla podría reemplazar al hero.
 */
export const canAutoplay = ({ slideCount, armed, paused, reducedMotion, hidden }: AutoplayState): boolean =>
  slideCount > 1 && armed && !paused && !reducedMotion && !hidden;

/**
 * Eventos que cuentan como interacción. `scroll` no: también lo disparan
 * `ScrollToTop` y la restauración del navegador sin que nadie toque la página.
 */
export const FIRST_INTERACTION_EVENTS = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const;

export const nextSlideIndex = (current: number, total: number): number => (current + 1) % total;
