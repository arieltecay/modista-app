import type { SeedCourse, SeedRoot } from './types';

/**
 * Course data the edge writes for crawlers, so the course page renders without waiting for the API.
 * Google rendered an empty page while the API woke up and flagged courses as soft 404 (Search Console, 2026-12-14).
 */
export const COURSE_SEED_ID = 'seo-course';

/** `<`, `>`, `&` and line separators as JSON escapes: CMS text cannot close the script. */
const UNSAFE_IN_SCRIPT = /[<>&\u2028\u2029]/g;

const escapeForScript = (json: string): string =>
  json.replace(UNSAFE_IN_SCRIPT, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`);

/**
 * Only what the course page shows. The public list also carries `coursePaid` (the paid-content link), `deeplink`
 * and `mpPaymentLink`: in the HTML, crawlers would store them in caches nobody can purge.
 */
const SEED_FIELDS = ['id', 'title', 'description', 'shortDescription', 'price', 'imageUrl', 'isPresencial', 'isTopSeller'];

const pickSeedFields = (course: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(SEED_FIELDS.filter((field) => course[field] !== undefined).map((field) => [field, course[field]]));

export const renderCourseSeed = (course: Record<string, unknown>): string =>
  `<script id="${COURSE_SEED_ID}" type="application/json">${escapeForScript(JSON.stringify(pickSeedFields(course)))}</script>`;

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** The seed only for the course in the URL; any other case reads from the API as before. */
export const readCourseSeed = <T extends SeedCourse>(root: SeedRoot | undefined, id: string | undefined): T | null => {
  if (!root || !id) return null;
  const seed = parse(root.getElementById(COURSE_SEED_ID)?.textContent ?? '');
  const isCourse = typeof seed === 'object' && seed !== null && (seed as SeedCourse).id === id;
  return isCourse ? (seed as T) : null;
};
