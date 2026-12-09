interface RatingSummary {
  average: number | null;
  count: number;
}

/** schema.org `aggregateRating` of the course, only when there are approved reviews (an empty one is invalid). */
export const buildAggregateRating = (summary: RatingSummary | null) =>
  summary?.count && summary.average !== null
    ? { '@type': 'AggregateRating', ratingValue: summary.average, reviewCount: summary.count, bestRating: 5, worstRating: 1 }
    : undefined;
