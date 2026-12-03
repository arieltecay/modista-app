import { describe, expect, it } from 'vitest';
import { FIRST_INTERACTION_EVENTS, canAutoplay, nextSlideIndex } from '.';

const READY = { slideCount: 3, armed: true, paused: false, reducedMotion: false, hidden: false };

describe('canAutoplay', () => {
  it('rotates when there are several slides and nothing stops it', () => {
    expect(canAutoplay(READY)).toBe(true);
  });

  it.each([
    ['a single slide', { slideCount: 1 }],
    // Sin interacción el LCP sigue abierto: una slide nueva podría pasar a ser el LCP.
    ['the visitor has not interacted yet', { armed: false }],
    ['paused (button, hover or focus)', { paused: true }],
    ['prefers-reduced-motion', { reducedMotion: true }],
    ['the tab is hidden', { hidden: true }],
  ])('does not rotate with %s', (_case, change) => {
    expect(canAutoplay({ ...READY, ...change })).toBe(false);
  });
});

describe('nextSlideIndex', () => {
  it('advances and wraps to the first slide', () => {
    expect(nextSlideIndex(0, 3)).toBe(1);
    expect(nextSlideIndex(2, 3)).toBe(0);
  });
});

describe('FIRST_INTERACTION_EVENTS', () => {
  it('arms only on real input: a programmatic scroll (ScrollToTop, restoration) does not', () => {
    expect(FIRST_INTERACTION_EVENTS).not.toContain('scroll');
    expect(FIRST_INTERACTION_EVENTS).toEqual(expect.arrayContaining(['wheel', 'touchmove', 'pointerdown', 'keydown']));
  });
});
