import { describe, expect, it } from 'vitest';
import { getLoadError, getLoadStart } from '.';

const SEED = { id: 'c-1', title: 'Batas para todos' };

describe('getLoadStart', () => {
  it('shows the seeded course again instead of the skeleton (also after SPA navigation)', () => {
    expect(getLoadStart(SEED, true)).toEqual({ loading: false, course: SEED });
  });

  it('shows the skeleton without a seed for this course', () => {
    expect(getLoadStart(SEED, false)).toEqual({ loading: true });
    expect(getLoadStart(null, false)).toEqual({ loading: true });
  });
});

describe('getLoadError', () => {
  it('keeps the seeded page when the API fails', () => {
    expect(getLoadError(new Error('Network Error'), true)).toBeNull();
  });

  it('shows the error without a seed, as before', () => {
    expect(getLoadError(new Error('Network Error'), false)).toBe('Network Error');
    expect(getLoadError('boom', false)).toBe('Error desconocido');
  });
});
