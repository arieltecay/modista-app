import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ReviewView } from './index';
import type { ReviewViewProps } from './types';

const invitation = { courseId: 'c1', courseTitle: 'Camisas', displayName: 'Ana P.', alreadyReviewed: false };
const render = (state: ReviewViewProps['state']) =>
  renderToStaticMarkup(<ReviewView state={state} initialRating={0} onSubmit={async () => null} onRetry={() => {}} />);

describe('ReviewView', () => {
  it('shows each state of the link', () => {
    expect(render({ status: 'loading' })).toContain('role="status"');
    expect(render({ status: 'not_found' })).toContain('Este link no es válido');
    expect(render({ status: 'error' })).toContain('Reintentar');
    expect(render({ status: 'form', invitation })).toContain('Enviar reseña');
    expect(render({ status: 'saved', invitation })).toContain('¡Gracias por tu reseña!');
    expect(render({ status: 'already_reviewed', invitation })).toContain('Ya dejaste tu reseña');
  });

  it('links back to the course after saving', () => {
    expect(render({ status: 'saved', invitation })).toContain('href="/cursos/c1"');
  });
});
