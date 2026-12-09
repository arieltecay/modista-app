import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CourseReviews } from './index';
import type { CourseReviewsProps } from './types';

const reviews: CourseReviewsProps['reviews'] = {
  summary: { average: 4.5, count: 2 },
  total: 2,
  hasMore: false,
  items: [
    { id: 'r1', rating: 5, comment: 'Excelente, <b>aprendí</b> mucho', displayName: 'Ana P.', avatarId: 'avatar-03', adminReply: '¡Gracias Ana!', createdAt: '2026-11-20T12:00:00Z' },
    { id: 'r2', rating: 4, comment: 'Muy claro todo', displayName: 'Luz M.', avatarId: 'nope', adminReply: null, createdAt: '2026-10-02T12:00:00Z' },
  ],
};

describe('CourseReviews', () => {
  const html = renderToStaticMarkup(<CourseReviews reviews={reviews} />);

  it('shows the average and how many reviews it comes from', () => {
    expect(html).toContain('4,5');
    expect(html).toContain('2 reseñas');
    expect(html).toContain('aria-label="4,5 de 5 estrellas"');
  });

  it('lists each review with its stars, name, avatar and the reply of the school', () => {
    expect(html).toContain('Ana P.');
    expect(html).toContain('src="/avatars/avatar-03.svg"');
    expect(html).toContain('aria-label="5 de 5 estrellas"');
    expect(html).toContain('¡Gracias Ana!');
    expect(html).toContain('noviembre de 2026');
  });

  it('prints comments as text, never as html', () => {
    expect(html).toContain('&lt;b&gt;aprendí&lt;/b&gt;');
  });

  it('falls back to a known avatar for an unknown id', () => {
    expect(html).toContain('src="/avatars/avatar-01.svg"');
  });

  it('says it in singular for one review', () => {
    const one = renderToStaticMarkup(<CourseReviews reviews={{ ...reviews, summary: { average: 5, count: 1 }, total: 1, items: reviews.items.slice(0, 1) }} />);
    expect(one).toContain('1 reseña');
    expect(one).not.toContain('1 reseñas');
  });

  it('offers to load more while there are more than shown', () => {
    expect(renderToStaticMarkup(<CourseReviews reviews={{ ...reviews, total: 15, hasMore: true }} onLoadMore={() => {}} />)).toContain('Ver más reseñas');
    expect(html).not.toContain('Ver más reseñas');
  });
});
