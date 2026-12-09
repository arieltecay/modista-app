import { describe, expect, it } from 'vitest';
import { buildAggregateRating } from './reviewsSchema';

describe('buildAggregateRating', () => {
  it('describes the approved reviews for Google', () => {
    expect(buildAggregateRating({ average: 4.7, count: 12 })).toEqual({
      '@type': 'AggregateRating',
      ratingValue: 4.7,
      reviewCount: 12,
      bestRating: 5,
      worstRating: 1,
    });
  });

  it('is left out while there are no approved reviews: an empty rating is invalid markup', () => {
    expect(buildAggregateRating({ average: null, count: 0 })).toBeUndefined();
    expect(buildAggregateRating(null)).toBeUndefined();
  });
});
