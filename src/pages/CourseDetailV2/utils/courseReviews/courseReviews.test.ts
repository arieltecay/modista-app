import { describe, expect, it } from 'vitest';
import { appendReviewPage, toCourseReviews } from './index';

const item = (id: string) => ({ id, rating: 5, comment: 'Muy bueno', displayName: 'Ana P.', avatarId: 'avatar-01', adminReply: null, createdAt: '2026-11-20T12:00:00Z' });
const page = (ids: string[], total = 12) => ({ summary: { average: 4.5, count: total }, items: ids.map(item), total });

describe('toCourseReviews', () => {
  it('keeps a well formed answer', () => {
    expect(toCourseReviews(page(['a']))).toEqual({ ...page(['a']), hasMore: true });
  });

  it('drops anything else, so a broken cache or proxy only hides the block instead of crashing the page', () => {
    for (const bad of [null, '<html>', {}, { summary: { count: 3 } }, { summary: { average: 4 }, items: [], total: 1 }, { summary: { count: 1 }, items: 'x', total: 1 }]) {
      expect(toCourseReviews(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  it('has no more pages once every review is shown', () => {
    expect(toCourseReviews(page(['a', 'b'], 2))?.hasMore).toBe(false);
  });
});

describe('appendReviewPage', () => {
  it('adds the next page without repeating a review that shifted pages', () => {
    const merged = appendReviewPage(toCourseReviews(page(['a', 'b']))!, toCourseReviews(page(['b', 'c']))!);
    expect(merged.items.map(({ id }) => id)).toEqual(['a', 'b', 'c']);
    expect(merged.hasMore).toBe(true);
  });

  it('stops offering more when a page comes back empty (a stale total in the cache)', () => {
    const merged = appendReviewPage(toCourseReviews(page(['a']))!, toCourseReviews(page([]))!);
    expect(merged.items).toHaveLength(1);
    expect(merged.hasMore).toBe(false);
  });
});
