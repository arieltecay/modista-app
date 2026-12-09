import { normalizePath } from './meta';

/**
 * Routes of `App.tsx` (plus the invoice and review pages mounted in `main.jsx`). Anything else answers 404 to crawlers.
 * `routes.test.ts` fails if App.tsx gains a route missing here.
 */
export const KNOWN_ROUTES = [
  '/',
  '/cursos',
  '/cursos/:id',
  '/tarifario',
  '/sobre-mi',
  '/privacidad',
  '/terminos',
  '/lp/:slug',
  '/payment/success',
  '/payment/failure',
  '/payment/pending',
  '/factura/:token',
  '/resena/:token',
  '/resena/:token/baja',
];

/** Case-insensitive like React Router: `/Cursos/abc` renders the course for people, so crawlers get it too. */
const toPattern = (route: string): RegExp => new RegExp(`^${route.replace(/:[a-z]+/g, '[^/]+')}$`, 'i');

const ROUTE_PATTERNS = KNOWN_ROUTES.map(toPattern);

export const isKnownRoute = (pathname: string): boolean => {
  const path = normalizePath(pathname);
  return ROUTE_PATTERNS.some((pattern) => pattern.test(path));
};
