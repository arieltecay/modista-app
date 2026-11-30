import { describe, expect, it } from 'vitest';
import { buildCourseMeta, buildLandingMeta, getStaticPageMeta, injectMeta } from './meta';
import { DEFAULT_IMAGE, SITE_URL } from './pages';

const INDEX_HTML = '<html><head><meta charset="UTF-8" />\n  <title>Modista App</title>\n</head><body></body></html>';

const course = {
  id: 'cef8babb-48fa-4071-af21-d836d78be66b',
  title: 'Curso: Una camisa, varios cuellos.',
  shortDescription: 'En este curso aprenderás a hacerte una camisa a medida.',
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/modista_app/camisa.jpg',
};

describe('getStaticPageMeta', () => {
  it('uses the same title the page sets with Helmet', () => {
    expect(getStaticPageMeta('/cursos')).toMatchObject({
      title: 'Cursos de Costura — Modista | Modista App',
      url: `${SITE_URL}/cursos`,
      image: DEFAULT_IMAGE,
    });
  });

  it('ignores a trailing slash', () => {
    expect(getStaticPageMeta('/sobre-mi/')?.url).toBe(`${SITE_URL}/sobre-mi`);
  });

  it('returns null for routes without fixed copy', () => {
    expect(getStaticPageMeta('/cursos/abc')).toBeNull();
  });
});

describe('buildCourseMeta', () => {
  it('builds the preview from the course and a 1200x630 image', () => {
    const meta = buildCourseMeta(course);
    expect(meta.title).toBe('Curso: Una camisa, varios cuellos. | Modista App');
    expect(meta.description).toBe(course.shortDescription);
    expect(meta.url).toBe(`${SITE_URL}/cursos/${course.id}`);
    expect(meta.image).toContain('w_1200,h_630');
    expect(meta.type).toBe('product');
  });

  it('collapses line breaks and trims long descriptions', () => {
    const meta = buildCourseMeta({ ...course, title: 'MASTERCLASS\nPANTALÓN', shortDescription: 'a '.repeat(200) });
    expect(meta.title).toBe('MASTERCLASS PANTALÓN | Modista App');
    expect(meta.description.length).toBeLessThanOrEqual(160);
    expect(meta.description.endsWith('…')).toBe(true);
  });
});

describe('buildLandingMeta', () => {
  it('prefers the landing copy over the course copy', () => {
    const meta = buildLandingMeta('camisas', { customTitle: 'Camisas', customDescription: 'Preventa' }, course);
    expect(meta).toMatchObject({
      title: 'Camisas | Modista App',
      description: 'Preventa',
      url: `${SITE_URL}/lp/camisas`,
    });
  });

  it('falls back to the course copy', () => {
    expect(buildLandingMeta('camisas', {}, course).description).toBe(course.shortDescription);
  });
});

describe('injectMeta', () => {
  it('replaces the generic title with escaped tags', () => {
    const html = injectMeta(INDEX_HTML, { ...buildCourseMeta(course), title: 'Tom & "Jerry" <3' });
    expect(html).not.toContain('<title>Modista App</title>');
    expect(html).toContain('<title>Tom &amp; &quot;Jerry&quot; &lt;3</title>');
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/cursos/${course.id}" />`);
    expect(html).toContain('<meta property="og:image" content="');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
  });

  it('writes $ patterns literally', () => {
    const html = injectMeta(INDEX_HTML, { ...buildCourseMeta(course), description: 'Precio $$ y $` final' });
    expect(html).toContain('content="Precio $$ y $` final"');
    expect(html.match(/<meta charset/g)).toHaveLength(1);
  });

  it('leaves the document untouched when it has no generic title', () => {
    expect(injectMeta('<html></html>', buildCourseMeta(course))).toBe('<html></html>');
  });
});
