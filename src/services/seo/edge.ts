import { buildCourseMeta, buildLandingMeta, getStaticPageMeta, injectMeta, normalizePath } from './meta';
import { buildSitemap } from './sitemap';
import type { ApiFetch, PageMeta, PageRequest, SeoCourse, SeoLanding } from './types';

const API_TIMEOUT_MS = 1500;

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
  data?: { landing?: SeoLanding; course?: ApiCourse };
}

const toSeoCourse = (course: ApiCourse): SeoCourse => ({
  ...course,
  id: course.uuid || course.id || course._id || '',
});

/** Short timeout and edge cache: a slow API must never delay the page. */
const getJson = async <T>(fetchApi: ApiFetch, url: string): Promise<T | null> => {
  try {
    const init = { signal: AbortSignal.timeout(API_TIMEOUT_MS), cf: { cacheTtl: 300, cacheEverything: true } };
    const response = await fetchApi(url, init);
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
};

/** Public course list. Never `/courses/:id`: that endpoint sends CAPI events. */
const getCourses = async (fetchApi: ApiFetch, apiUrl: string): Promise<SeoCourse[]> => {
  const courses = await getJson<ApiCourse[]>(fetchApi, `${apiUrl}/courses`);
  return Array.isArray(courses) ? courses.map(toSeoCourse) : [];
};

/** The course is not in a non-empty public list: inactive or deleted. */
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

  const [, section, key, ...rest] = path.split('/');
  const id = key && !rest.length ? safeDecode(key) : null;
  if (!id) return null;

  if (section === 'cursos') {
    const courses = await getCourses(fetchApi, apiUrl);
    const course = courses.find((item) => item.id === id);
    if (course) return buildCourseMeta(course);
    // An empty list may be an API outage: answering 404 then would deindex every course.
    return courses.length ? NOT_FOUND : null;
  }
  if (section === 'lp') {
    const full = await getJson<LandingFull>(fetchApi, `${apiUrl}/landings/slug/${encodeURIComponent(id)}/full`);
    const { landing, course } = full?.data ?? {};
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

export const renderSitemap = async (fetchApi: ApiFetch, apiUrl: string): Promise<Response> => {
  const courses = await getCourses(fetchApi, apiUrl);
  return new Response(buildSitemap(courses), {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': courses.length ? 'public, max-age=3600' : 'public, max-age=300',
    },
  });
};
