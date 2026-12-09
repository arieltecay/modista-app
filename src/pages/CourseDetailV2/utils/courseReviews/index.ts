import type { LoadedCourseReviews, ReviewEntry } from './types';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/**
 * The API answer, or null if it does not have the expected shape (a broken cache or a proxy page):
 * the block then stays hidden instead of crashing the sales page.
 */
export const toCourseReviews = (data: unknown): LoadedCourseReviews | null => {
  if (!isRecord(data) || !isRecord(data.summary) || !Array.isArray(data.items)) return null;
  const { average, count } = data.summary;
  if (typeof count !== 'number' || (average !== null && typeof average !== 'number') || typeof data.total !== 'number') return null;
  const items = data.items as ReviewEntry[];
  return { summary: { average, count }, items, total: data.total, hasMore: items.length > 0 && items.length < data.total };
};

/** Adds the next page. The API pages by offset, so a review approved meanwhile can repeat: it is shown once. */
export const appendReviewPage = (current: LoadedCourseReviews, next: LoadedCourseReviews): LoadedCourseReviews => {
  const seen = new Set(current.items.map(({ id }) => id));
  const items = [...current.items, ...next.items.filter(({ id }) => !seen.has(id))];
  return { ...next, items, hasMore: next.items.length > 0 && items.length < next.total };
};
