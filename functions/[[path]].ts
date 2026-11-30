// Cloudflare Pages Function — SPA Routing
// Sirve index.html para todas las rutas sin extensión de archivo,
// y deja pasar los assets estáticos (JS, CSS, imágenes, etc.).
// Escribe en el HTML los meta tags de la ruta: buscadores y vistas previas de WhatsApp/Meta no ejecutan React.
import { renderPage } from '../src/services/seo/edge';

const DEFAULT_API_URL = 'https://api-modista.vercel.app/api';

export async function onRequest(context: {
  request: Request;
  env: { ASSETS: { fetch: (req: Request) => Promise<Response> }; SEO_API_URL?: string };
  next: () => Promise<Response>;
}): Promise<Response> {
  const url = new URL(context.request.url);

  // Dejar pasar assets estáticos y archivos con extensión
  if (/\.[a-z0-9]+$/i.test(url.pathname)) {
    return context.next();
  }

  // Para todas las demás rutas (SPA), servir index.html.
  // Sin validadores condicionales: un 304 del archivo estático ocultaría los meta tags de la ruta.
  const headers = new Headers(context.request.headers);
  headers.delete('if-none-match');
  headers.delete('if-modified-since');
  const page = await context.env.ASSETS.fetch(new Request(`${url.origin}/index.html`, { method: 'GET', headers }));
  const userAgent = context.request.headers.get('user-agent') || '';
  const fetchDest = context.request.headers.get('sec-fetch-dest') || undefined;
  return renderPage({ pathname: url.pathname, userAgent, fetchDest }, page, fetch, context.env.SEO_API_URL || DEFAULT_API_URL);
}
