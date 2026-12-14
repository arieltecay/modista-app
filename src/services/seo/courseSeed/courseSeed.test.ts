import { describe, expect, it } from 'vitest';
import { COURSE_SEED_ID, readCourseSeed, renderCourseSeed } from '.';
import type { SeedRoot } from './types';

const COURSE = { id: 'c-1', title: 'Batas para todos', price: 15000 };

/** Parses the rendered script back, the way the browser would hand its text to the page. */
const rootFrom = (html: string): SeedRoot => ({
  getElementById: (elementId) => {
    const match = html.match(new RegExp(`<script id="${elementId}" type="application/json">([\\s\\S]*?)</script>`));
    return match ? { textContent: match[1] } : null;
  },
});

describe('renderCourseSeed', () => {
  it('writes the course as a JSON script the page can read', () => {
    const html = renderCourseSeed(COURSE);
    expect(html).toContain(`<script id="${COURSE_SEED_ID}" type="application/json">`);
    expect(readCourseSeed(rootFrom(html), 'c-1')).toEqual(COURSE);
  });

  it('only publishes the fields the page shows: never the paid-content or payment links', () => {
    const course = { ...COURSE, coursePaid: 'https://drive/secret', deeplink: 'https://app/x', mpPaymentLink: 'https://mp/x', _id: 'db-1' };
    const html = renderCourseSeed(course);
    expect(html).not.toMatch(/coursePaid|deeplink|mpPaymentLink|db-1|secret/);
    expect(readCourseSeed(rootFrom(html), 'c-1')).toEqual(COURSE);
  });

  it('cannot close the script from CMS text', () => {
    const course = { ...COURSE, title: '</script><script>alert(1)</script> & \u2028' };
    const html = renderCourseSeed(course);
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(readCourseSeed(rootFrom(html), 'c-1')).toEqual(course);
  });
});

describe('readCourseSeed', () => {
  it('ignores a seed written for another course (SPA navigation)', () => {
    expect(readCourseSeed(rootFrom(renderCourseSeed(COURSE)), 'c-2')).toBeNull();
  });

  it('returns null without a document, a seed or valid JSON', () => {
    expect(readCourseSeed(undefined, 'c-1')).toBeNull();
    expect(readCourseSeed(rootFrom('<html></html>'), 'c-1')).toBeNull();
    expect(readCourseSeed({ getElementById: () => ({ textContent: '{oops' }) }, 'c-1')).toBeNull();
    expect(readCourseSeed({ getElementById: () => ({ textContent: '"text"' }) }, 'c-1')).toBeNull();
  });

  it('needs an id', () => {
    expect(readCourseSeed(rootFrom(renderCourseSeed(COURSE)), undefined)).toBeNull();
  });
});
