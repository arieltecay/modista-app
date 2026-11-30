import { describe, expect, it } from 'vitest';
import { toMetaDescription, toMetaTitle } from './text';
import { DEFAULT_DESCRIPTION } from './pages';

describe('meta text (shared by <SEO> and the edge so React reuses the edge tags)', () => {
  it('flattens titles and adds the site name', () => {
    expect(toMetaTitle('MASTERCLASS ONLINE \nPANTALÓN')).toBe('MASTERCLASS ONLINE PANTALÓN | Modista App');
    expect(toMetaTitle()).toBe('Modista App');
  });

  it('shortens descriptions to 160 characters and falls back to the default', () => {
    expect(toMetaDescription('a '.repeat(200))).toHaveLength(160);
    expect(toMetaDescription('')).toBe(DEFAULT_DESCRIPTION);
  });
});
