import { describe, expect, it } from 'vitest';
import { CAMISAS_PRESALE_SLUG, getLandingCopy } from './landing';

const course = { title: 'Camisa', shortDescription: 'Corta' };

describe('getLandingCopy', () => {
  it('uses the landing copy first', () => {
    expect(getLandingCopy('x', { customTitle: 'T', customDescription: 'D' }, course)).toEqual({
      title: 'T',
      description: 'D',
    });
  });

  it('uses the presale copy for the shirts landing without its own description', () => {
    expect(getLandingCopy(CAMISAS_PRESALE_SLUG, {}, course).description).toMatch(/^Aprendé a crear una camisa/);
  });

  it('falls back to the course', () => {
    expect(getLandingCopy('x', {}, course)).toEqual({ title: 'Camisa', description: 'Corta' });
  });
});
