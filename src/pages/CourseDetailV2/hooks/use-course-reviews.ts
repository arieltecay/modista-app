import { useCallback, useEffect, useState } from 'react';
import { getCourseReviews } from '../../../services/reviews';
import type { CourseReviewsData } from '../components/CourseReviews/types';

/**
 * Approved reviews of the course, 10 at a time. A failure only hides the block: the sales page never
 * depends on reviews.
 */
export const useCourseReviews = (courseId: string | undefined) => {
  const [reviews, setReviews] = useState<CourseReviewsData | null>(null);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    setReviews(null);
    setPage(1);
    if (!courseId) return;
    let cancelled = false;
    getCourseReviews(courseId)
      .then((data) => !cancelled && setReviews(data))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const loadMore = useCallback(async () => {
    if (!courseId || loadingMore) return;
    setLoadingMore(true);
    try {
      const next = await getCourseReviews(courseId, page + 1);
      setReviews((current) => (current ? { ...next, items: [...current.items, ...next.items] } : next));
      setPage((value) => value + 1);
    } catch {
      // Keeps what is shown; the button stays to try again.
    } finally {
      setLoadingMore(false);
    }
  }, [courseId, loadingMore, page]);

  return { reviews, loadMore, loadingMore };
};
