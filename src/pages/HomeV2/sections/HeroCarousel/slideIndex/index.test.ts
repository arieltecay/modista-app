import { describe, expect, it } from 'vitest';
import { slideIndexFromScroll } from '.';

describe('slideIndexFromScroll', () => {
  it('rounds to the slide that fills most of the track', () => {
    expect(slideIndexFromScroll(0, 400, 0)).toBe(0);
    expect(slideIndexFromScroll(190, 400, 0)).toBe(0);
    expect(slideIndexFromScroll(210, 400, 0)).toBe(1);
    expect(slideIndexFromScroll(800, 400, 1)).toBe(2);
  });

  it('keeps the current slide while the track has no width (hidden or not laid out yet)', () => {
    expect(slideIndexFromScroll(0, 0, 2)).toBe(2);
  });
});
