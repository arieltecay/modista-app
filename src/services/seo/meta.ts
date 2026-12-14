import { getOptimizedUrl } from '../../utils/image-utils';
import { renderCourseSeed } from './courseSeed';
import { getLandingCopy } from './landing';
import { DEFAULT_IMAGE, PAGE_COPY, SITE_NAME, SITE_URL } from './pages';
import { toMetaDescription, toMetaTitle } from './text';
import type { PageMeta, SeoCourse, SeoLanding } from './types';

const GENERIC_TITLE = `<title>${SITE_NAME}</title>`;

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const courseImage = (course: SeoCourse): string => getOptimizedUrl(course.imageUrl, 1200, 630) || DEFAULT_IMAGE;

export const normalizePath = (pathname: string): string => pathname.replace(/\/+$/, '') || '/';

export const getStaticPageMeta = (pathname: string): PageMeta | null => {
  const path = normalizePath(pathname);
  if (!(path in PAGE_COPY)) return null;
  const copy = PAGE_COPY[path as keyof typeof PAGE_COPY];
  return {
    title: toMetaTitle(copy.title),
    description: toMetaDescription(copy.description),
    url: `${SITE_URL}${path === '/' ? '/' : path}`,
    image: DEFAULT_IMAGE,
    type: 'website',
  };
};

export const buildCourseMeta = (course: SeoCourse): PageMeta => ({
  title: toMetaTitle(course.title),
  description: toMetaDescription(course.shortDescription || course.description),
  url: `${SITE_URL}/cursos/${encodeURIComponent(course.id)}`,
  image: courseImage(course),
  type: 'product',
});

export const buildLandingMeta = (slug: string, landing: SeoLanding, course: SeoCourse): PageMeta => {
  const copy = getLandingCopy(slug, landing, course);
  return {
    title: toMetaTitle(copy.title),
    description: toMetaDescription(copy.description),
    url: `${SITE_URL}/lp/${encodeURIComponent(slug)}`,
    image: courseImage(course),
    type: 'website',
  };
};

/**
 * React 19 adopts these tags only if `<SEO>` renders the same attribute values; otherwise they stay duplicated.
 */
const renderTags = (meta: PageMeta): string => {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const image = escapeHtml(meta.image);
  const url = escapeHtml(meta.url);
  const metas: [string, string, string][] = [
    ['name', 'description', description],
    ['property', 'og:type', meta.type],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:image', image],
    ['property', 'og:url', url],
    ['property', 'og:site_name', SITE_NAME],
    ['property', 'og:locale', 'es_AR'],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image],
  ];
  return [
    `<title>${title}</title>`,
    `<link rel="canonical" href="${url}" />`,
    ...metas.map(([key, name, content]) => `<meta ${key}="${name}" content="${content}" />`),
    ...(meta.seed ? [renderCourseSeed(meta.seed)] : []),
  ].join('\n  ');
};

export const injectMeta = (html: string, meta: PageMeta): string =>
  html.includes(GENERIC_TITLE) ? html.replace(GENERIC_TITLE, () => renderTags(meta)) : html;
