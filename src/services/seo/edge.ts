import { buildCourseMeta, buildLandingMeta, getStaticPageMeta, injectMeta, normalizePath } from './meta';
import { isKnownRoute } from './routes';
import { isPrivateDocumentPath } from '../../utils/privateRoutes';
import { buildSitemap } from './sitemap';
import type { ApiFetch, PageMeta, PageRequest, SeoCourse, SeoLanding } from './types';

/**
 * Only crawlers and the sitemap wait for the API. A cold Vercel start takes ~3 s: with 1.5 s,
 * Google got the generic shell and flagged courses as duplicates (Search Console, 2026-12-10).
 */
const API_TIMEOUT_MS = 5000;

/**
 * Search engines and link-preview bots. Only they wait for the API: people (and the paid landing's LCP)
 * get the HTML right away, and React writes the same tags after loading.
 */
const CRAWLER_UA =
  /bot\b|crawl|spider|slurp|facebookexternalhit|facebookcatalog|meta-externalagent|whatsapp|telegram|twitter|linkedin|pinterest|discord|slack|embedly|skype|google-inspectiontool|bingpreview|applebot|yandex|baidu/i;

const isCrawler = (userAgent: string): boolean => CRAWLER_UA.test(userAgent);

const safeDecode = (value: string): string | null => {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
};

/** Raw course as the API sends it: `uuid` is the public id. */
interface ApiCourse {
  title: string;
  uuid?: string;
  id?: string;
  _id?: string;
  shortDescription?: string;
  description?: string;
  imageUrl?: string;
  status?: string;
  updatedAt?: string;
}

interface LandingFull {
  message?: string;
  data?: { landing?: SeoLanding; course?: ApiCourse };
}

/**
 * Messages of `GET /landings/slug/:slug/full` (api/controllers/landing/index.ts). The API's catch-all also answers
 * 404 with `success: false`, so only these count as "does not exist"; if they change, bots get 200 (safe side).
 */
const LANDING_NOT_FOUND_MESSAGES = ['Landing Page no encontrada o inactiva', 'Curso no encontrado'];

/** Status 0 means the request failed (timeout, network). */
interface ApiAnswer<T> {
  status: number;
  body: T | null;
}

const toSeoCourse = (course: ApiCourse): SeoCourse => ({
  ...course,
  id: course.uuid || course.id || course._id || '',
});

/** Timeout and edge cache: people never wait for this call (crawlers and sitemap only). */
const requestJson = async <T>(fetchApi: ApiFetch, url: string): Promise<ApiAnswer<T>> => {
  try {
    const init = { signal: AbortSignal.timeout(API_TIMEOUT_MS), cf: { cacheTtl: 300, cacheEverything: true } };
    const response = await fetchApi(url, init);
    const body = (await response.json().catch(() => null)) as T | null;
    return { status: response.status, body };
  } catch {
    return { status: 0, body: null };
  }
};

const getJson = async <T>(fetchApi: ApiFetch, url: string): Promise<T | null> => {
  const { status, body } = await requestJson<T>(fetchApi, url);
  return status >= 200 && status < 300 ? body : null;
};

/** Public course list, or `null` when the API failed. Never `/courses/:id`: that endpoint sends CAPI events. */
const fetchCourses = async (fetchApi: ApiFetch, apiUrl: string): Promise<SeoCourse[] | null> => {
  const courses = await getJson<ApiCourse[]>(fetchApi, `${apiUrl}/courses`);
  return Array.isArray(courses) ? courses.map(toSeoCourse) : null;
};

const getCourses = async (fetchApi: ApiFetch, apiUrl: string): Promise<SeoCourse[]> =>
  (await fetchCourses(fetchApi, apiUrl)) ?? [];

/**
 * The page does not exist for crawlers: an unknown route, a course missing from a non-empty public list,
 * or a landing the API itself answers 404 for. Outages never count: they would deindex the whole site.
 */
const NOT_FOUND = 'not-found';

const resolveMeta = async (
  request: PageRequest,
  fetchApi: ApiFetch,
  apiUrl: string,
): Promise<PageMeta | typeof NOT_FOUND | null> => {
  const path = normalizePath(request.pathname);
  const staticMeta = getStaticPageMeta(path);
  if (staticMeta) return staticMeta;
  if (!isCrawler(request.userAgent)) return null;
  if (!isKnownRoute(path)) return NOT_FOUND;

  const [, rawSection = '', key, ...rest] = path.split('/');
  // React Router matches case-insensitively: `/LP/slug` is the same landing for people.
  const section = rawSection.toLowerCase();
  const id = key && !rest.length ? safeDecode(key) : null;
  if (!id) return null;

  if (section === 'cursos') {
    const courses = await getCourses(fetchApi, apiUrl);
    const course = courses.find((item) => item.id === id);
    // The seed lets the page render without the API: a slow cold start made Google see an empty page (soft 404).
    if (course) return { ...buildCourseMeta(course), seed: { ...course } };
    // An empty list may be an API outage: answering 404 then would deindex every course.
    return courses.length ? NOT_FOUND : null;
  }
  if (section === 'lp') {
    const full = await requestJson<LandingFull>(fetchApi, `${apiUrl}/landings/slug/${encodeURIComponent(id)}/full`);
    // Only the controller's own 404 counts: a routing 404 (bad deploy, wrong SEO_API_URL) must not deindex every landing.
    if (full.status === 404 && LANDING_NOT_FOUND_MESSAGES.includes(full.body?.message ?? '')) return NOT_FOUND;
    const { landing, course } = (full.status === 200 && full.body?.data) || {};
    return landing && course ? buildLandingMeta(id, landing, toSeoCourse(course)) : null;
  }
  return null;
};

/** Writes the route's meta tags into the SPA's `index.html`; any failure serves the page unchanged. */
export const renderPage = async (
  request: PageRequest,
  page: Response,
  fetchApi: ApiFetch,
  apiUrl: string,
): Promise<Response> => {
  if (!page.ok || !page.headers.get('content-type')?.includes('text/html')) return page;
  // Token urls (invoice, review link): no meta to write, but no search engine nor Referer either.
  // `public/_headers` does not reach responses built by a Function, so the headers are set here.
  if (isPrivateDocumentPath(request.pathname)) {
    const headers = new Headers(page.headers);
    headers.set('Referrer-Policy', 'no-referrer');
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(page.body, { status: page.status, headers });
  }
  // The service worker precaches `/index.html` (Cloudflare redirects it to `/`) with `fetch()`: that copy is the shell
  // for every route, so it must stay generic or the home tags linger on other pages.
  if (request.fetchDest && request.fetchDest !== 'document') return page;
  const meta = await resolveMeta(request, fetchApi, apiUrl);
  // Same SPA shell, so people still see the not-found view; Google stops reporting a soft 404.
  if (meta === NOT_FOUND) return new Response(page.body, { status: 404, headers: page.headers });
  if (!meta) return page;

  const headers = new Headers(page.headers);
  // The static file's validators would answer 304 with stale meta after the copy changes.
  ['content-length', 'etag', 'last-modified'].forEach((name) => headers.delete(name));
  return new Response(injectMeta(await page.text(), meta), { status: page.status, headers });
};

/** Seconds Google should wait before asking for the sitemap again after an outage. */
const SITEMAP_RETRY_AFTER_S = '600';

/**
 * One retry (a cold API may time out once), then 503. A 200 without courses made Google keep a
 * 4-URL sitemap (Search Console, 2026-12-25); on a 503 it keeps the last good one and retries.
 */
export const renderSitemap = async (fetchApi: ApiFetch, apiUrl: string): Promise<Response> => {
  const courses = (await fetchCourses(fetchApi, apiUrl)) ?? (await fetchCourses(fetchApi, apiUrl));
  if (!courses) {
    return new Response('Sitemap temporarily unavailable', {
      status: 503,
      headers: { 'retry-after': SITEMAP_RETRY_AFTER_S, 'cache-control': 'no-store' },
    });
  }
  return new Response(buildSitemap(courses), {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': courses.length ? 'public, max-age=3600' : 'public, max-age=300',
    },
  });
};
