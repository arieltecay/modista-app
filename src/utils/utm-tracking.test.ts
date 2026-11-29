import { afterEach, describe, expect, it, vi } from 'vitest';
import { captureUTMParameters, getStoredUTMData, getUTMPayload } from './utm-tracking';

const setBrowserContext = (search: string, cookie = ''): void => {
  const values = new Map<string, string>();
  vi.stubGlobal('window', { location: { search } });
  vi.stubGlobal('document', { cookie });
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  });
};

afterEach(() => vi.unstubAllGlobals());

describe('captureUTMParameters', () => {
  it.each(['?fbclid=AbC+DeF-123', '?fbclid=AbC%2BDeF-123'])(
    'preserves the click id exactly in fbc for %s',
    (search) => {
      setBrowserContext(search);
      captureUTMParameters();

      const fbc = getStoredUTMData()?.fbc;
      expect(fbc).toMatch(/^fb\.1\.\d+\.AbC\+DeF-123$/);
      expect(getUTMPayload().fbc).toBe(fbc);
    },
  );

  it('uses the Meta cookie when the URL has no click id', () => {
    setBrowserContext('?utm_source=instagram', '_fbc=fb.1.123.CookieId');
    captureUTMParameters();

    expect(getStoredUTMData()?.fbc).toBe('fb.1.123.CookieId');
  });
});
