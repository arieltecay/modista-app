import { ReviewItem } from './ReviewItem';
import { StarRow } from './StarRow';
import { formatRating } from './StarRow/format';
import type { CourseReviewsProps } from './types';

/** Approved reviews of the course: average, count and the list. The parent renders it only when there are reviews. */
export const CourseReviews = ({ reviews, onLoadMore, loadingMore = false }: CourseReviewsProps) => {
  const { average, count } = reviews.summary;
  return (
    <section aria-labelledby="course-reviews-title" className="mt-12">
      <h2 id="course-reviews-title" className="font-atelier-serif text-2xl font-semibold text-atelier-ink">
        Opiniones de alumnas
      </h2>
      {average !== null && (
        <div className="mt-3 flex items-center gap-3 font-atelier-sans">
          <span className="text-3xl font-bold text-atelier-ink">{formatRating(average)}</span>
          <StarRow value={average} size="lg" />
          <span className="text-sm text-atelier-muted-text">
            {count} {count === 1 ? 'reseña' : 'reseñas'}
          </span>
        </div>
      )}
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {reviews.items.map((review) => (
          <ReviewItem key={review.id} review={review} />
        ))}
      </ul>
      {onLoadMore && reviews.items.length < reviews.total && (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loadingMore}
          className="mt-6 rounded-full border border-atelier-primary px-6 py-2.5 font-atelier-sans text-sm font-semibold text-atelier-primary disabled:opacity-60"
        >
          {loadingMore ? 'Cargando…' : 'Ver más reseñas'}
        </button>
      )}
    </section>
  );
};
