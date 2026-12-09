import { useCallback, useEffect, useRef, useState } from 'react';
import { getCourseReviews } from '../../../services/reviews';
import { appendReviewPage, toCourseReviews } from '../utils/courseReviews';
import type { LoadedCourseReviews } from '../utils/courseReviews/types';

/**
 * Approved reviews of the course, 10 at a time. A failure or an unexpected answer only hides the block:
 * the sales page never depends on reviews. An answer for a course the page no longer shows is dropped.
 */
export const useCourseReviews = (courseId: string | undefined) => {
  const [reviews, setReviews] = useState<LoadedCourseReviews | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const pageRef = useRef(1);
  const courseRef = useRef(courseId);

  useEffect(() => {
    courseRef.current = courseId;
    pageRef.current = 1;
    setReviews(null);
    setLoadingMore(false);
    if (!courseId) return;
    getCourseReviews(courseId)
      .then((data) => courseRef.current === courseId && setReviews(toCourseReviews(data)))
      .catch(() => undefined);
  }, [courseId]);

  const loadMore = useCallback(async () => {
    if (!courseId || loadingMore) return;
    setLoadingMore(true);
    try {
      const next = toCourseReviews(await getCourseReviews(courseId, pageRef.current + 1));
      if (courseRef.current !== courseId || !next) return;
      pageRef.current += 1;
      setReviews((current) => (current ? appendReviewPage(current, next) : next));
    } catch {
      // Keeps what is shown; the button stays to try again.
    } finally {
      if (courseRef.current === courseId) setLoadingMore(false);
    }
  }, [courseId, loadingMore]);

  return { reviews, loadMore, loadingMore };
};
