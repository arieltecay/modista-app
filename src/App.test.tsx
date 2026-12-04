import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from './App';

const CANVAS_FALLBACK = '<div class="min-h-screen bg-atelier-canvas"></div>';

const renderAt = (path: string) =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('App routes', () => {
  it('shows the home skeleton (hero shape, no spinner) while / loads', () => {
    const html = renderAt('/');

    expect(html).toContain('data-home-skeleton');
    expect(html).not.toContain('animate-spin');
    expect(html).not.toContain('Cargando experiencia');
  });

  it.each(['/cursos', '/cursos/abc', '/tarifario', '/sobre-mi', '/privacidad', '/terminos'])(
    'shows the canvas fallback while %s loads',
    (path) => {
      const html = renderAt(path);

      expect(html).toContain(CANVAS_FALLBACK);
      expect(html).not.toContain('Cargando experiencia');
    },
  );

  it('keeps the dedicated fallback of payment returns', () => {
    expect(renderAt('/payment/success')).toContain('Verificando tu pago');
  });
});
