import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isKnownRoute, KNOWN_ROUTES } from './routes';

const APP_SOURCE = readFileSync(new URL('../../App.tsx', import.meta.url), 'utf8');

describe('isKnownRoute', () => {
  it.each([
    '/',
    '/cursos',
    '/cursos/abc',
    '/tarifario/',
    '/lp/camisas',
    '/payment/success',
    '/factura/tok',
    '/resena/tok',
    '/resena/tok/baja',
    '/Cursos/abc',
    '/LP/camisas',
  ])('accepts %s', (path) => expect(isKnownRoute(path)).toBe(true));

  it.each(['/blog', '/cursos/abc/extra', '/lp', '/payment', '/index.php', '/wp-admin/'])('rejects %s', (path) =>
    expect(isKnownRoute(path)).toBe(false),
  );

  it('lists every route of App.tsx: a missing one would answer 404 to Google', () => {
    const appPaths = [...APP_SOURCE.matchAll(/path="([^"*]+)"/g)].map(([, path]) => `/${path.replace(/^\//, '')}`);
    expect(appPaths.length).toBeGreaterThan(5);
    appPaths.forEach((path) => expect(KNOWN_ROUTES).toContain(path));
  });
});
