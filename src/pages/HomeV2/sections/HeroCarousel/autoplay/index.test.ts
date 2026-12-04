import { describe, expect, it } from 'vitest';
import { canAutoplay, nextSlideIndex } from '.';

const READY = { slideCount: 3, paused: false, reducedMotion: false, hidden: false };

describe('canAutoplay', () => {
  it('rotates as soon as there are several slides, without waiting for an interaction', () => {
    expect(canAutoplay(READY)).toBe(true);
  });

  it.each([
    ['a single slide', { slideCount: 1 }],
    ['paused (button or keyboard focus)', { paused: true }],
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
