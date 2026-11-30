import { PAGE_COPY, SITE_URL } from './pages';
import type { SeoCourse } from './types';

const escapeXml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** `lastmod` only when it is real: Google ignores sitemaps whose dates are always "today". */
const toUrl = (loc: string, lastmod?: string): string =>
  `<url><loc>${escapeXml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;

/** Fixed pages plus every active course. Landings stay out: they repeat the course for campaigns. */
export const buildSitemap = (courses: SeoCourse[]): string => {
  const pages = Object.keys(PAGE_COPY).map((path) => toUrl(`${SITE_URL}${path}`));
  const coursePages = courses
    .filter((course) => !course.status || course.status === 'active')
    .map((course) => toUrl(`${SITE_URL}/cursos/${encodeURIComponent(course.id)}`, course.updatedAt?.slice(0, 10)));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages,
    ...coursePages,
    '</urlset>',
  ].join('\n');
};
