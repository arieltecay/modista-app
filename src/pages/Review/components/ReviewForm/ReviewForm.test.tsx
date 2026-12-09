import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ReviewForm } from './index';

const invitation = { courseId: 'c1', courseTitle: 'Camisas a medida', displayName: 'Ana P.', alreadyReviewed: false };

describe('ReviewForm', () => {
  const html = renderToStaticMarkup(<ReviewForm invitation={invitation} initialRating={5} onSubmit={async () => null} />);

  it('names the course and says how the review will be signed', () => {
    expect(html).toContain('Camisas a medida');
    expect(html).toContain('Ana P.');
  });

  it('starts with the star clicked in the email', () => {
    expect(html).toMatch(/value="5"[^>]*checked=""|checked=""[^>]*value="5"/);
  });

  it('has the comment limits, the hidden anti-bot field and a submit button', () => {
    expect(html).toContain('maxLength="1000"');
    expect(html).toContain('0/1000');
    expect(html).toContain('name="alt_ref"');
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Enviar reseña</);
  });

  it('says the review is checked before it is published', () => {
    expect(html).toMatch(/revisamos/i);
  });
});
