// Cloudflare Pages Function — /sitemap.xml (todos los métodos: un HEAD no debe caer al 404 del catch-all)
// Arma el sitemap con las páginas fijas y los cursos activos de la API pública.
import { renderSitemap } from '../src/services/seo/edge';

const DEFAULT_API_URL = 'https://api-modista.vercel.app/api';

export const onRequest = (context: { env: { SEO_API_URL?: string } }): Promise<Response> =>
  renderSitemap(fetch, context.env.SEO_API_URL || DEFAULT_API_URL);
