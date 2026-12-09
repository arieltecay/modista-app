import { afterEach, describe, expect, it, vi } from 'vitest';
import { hidePageFromCrawlersAndReferrers } from './index';

interface FakeMeta { name: string; content: string }

const fakeDocument = (existing: FakeMeta[] = []) => {
  const metas = [...existing];
  return {
    metas,
    head: {
      querySelector: (selector: string) => metas.find((meta) => selector.includes(`"${meta.name}"`)) ?? null,
      appendChild: (meta: FakeMeta) => metas.push(meta),
    },
    createElement: () => ({ name: '', content: '' }),
  };
};

afterEach(() => vi.unstubAllGlobals());

describe('hidePageFromCrawlersAndReferrers', () => {
  it('adds noindex and no-referrer, reusing tags that already exist', () => {
    const doc = fakeDocument([{ name: 'robots', content: 'index' }]);
    vi.stubGlobal('document', doc);

    hidePageFromCrawlersAndReferrers();

    expect(doc.metas).toEqual([
      { name: 'robots', content: 'noindex, nofollow' },
      { name: 'referrer', content: 'no-referrer' },
    ]);
  });
});
