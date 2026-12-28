# SEO en el edge (meta tags y sitemap)

## Por qué existe
La app es una SPA: Google tarda en renderizarla y WhatsApp, Facebook e Instagram no ejecutan JS. Antes, todo link compartido mostraba solo "Modista App", sin foto ni descripción. Por eso `functions/[[path]].ts` escribe los meta tags de cada ruta en `index.html` y `functions/sitemap.xml.ts` arma el sitemap con los cursos activos.

## Reglas (no revertir sin evidencia)
- **No volver a un `public/sitemap.xml` estático.** Quedaba desactualizado: 4 URLs, sin cursos.
- **No usar `GET /api/courses/:id` en el edge.** Dispara CAPI: cada bot contaría como una visita en Meta. Usar la lista pública `/api/courses`.
- **No consultar la API para personas.** En `/cursos/:id` y `/lp/:slug` solo esperan bots y vistas previas (`CRAWLER_UA`). Si no, se demora el LCP de la landing paga.
- **El texto de los tags tiene que ser idéntico en `<SEO>` y en el edge**, atributo por atributo. React 19 (con Helmet v3) solo reutiliza un tag del head si coincide por completo; si no, queda duplicado. `data-rh` no sirve con React 19.
  - Títulos y descripciones: `src/services/seo/text.ts`.
  - Copia de landings: `src/services/seo/landing.ts`.
  - Páginas fijas: `PAGE_COPY` en `src/services/seo/pages.ts`.
- **No editar el título o la descripción de una página fija en el JSX:** se cambian en `PAGE_COPY`.
- **`index.html` debe conservar `<title>Modista App</title>`:** `injectMeta` lo reemplaza, y sin él no inserta nada.
- **Curso que no está en la lista pública → 404 solo para bots**, con el mismo HTML. Si la lista llega vacía (API caída) se responde 200: un 404 ahí desindexaría todos los cursos.
- **Landing → 404 a bots solo con los mensajes del controlador** (`LANDING_NOT_FOUND_MESSAGES` en `edge.ts`). El catch-all de la API también da 404 con `success:false`: no alcanza con eso. Timeout, 5xx o un mensaje cambiado dejan 200. Una landing reactivada puede seguir en 404 para bots ~5 min (caché).
- **Ruta nueva en `App.tsx` → agregarla a `KNOWN_ROUTES`** (`src/services/seo/routes.ts`); si no, Google recibe 404. `routes.test.ts` lo controla.
- **Usar `html.replace(..., () => tags)` con función:** un `$` del CMS rompe el HTML si se pasa un string.
- **No inyectar si `Sec-Fetch-Dest` no es `document`.** El SW precachea `/index.html`, Cloudflare lo redirige a `/` y esa copia es el shell de todas las rutas: con tags de la home, quedaban duplicados en cada página servida por el SW (visto en producción el 2026-11-29).
- **Timeout de la API en el edge: 5 s, no menos.** La API en frío tarda ~3 s; con 1,5 s Google recibía el shell genérico y marcaba cursos como duplicados (2026-12-10). Solo esperan bots y el sitemap.
- **La API debe dejar a Google leer sus GET públicos** (`robots.txt` de la API, `routes/robots`): si no, Google renderiza "Network Error" y marca Soft 404 (2026-12-10).
- **A los bots, `/cursos/:id` les lleva el curso en `<script id="seo-course">`** (`courseSeed/`), con los datos de la lista pública: la página se arma sin esperar a la API y la completa después (descripción larga). Sin eso, Google renderizaba la página vacía si la API tardaba, y la marcaba como Soft 404 (2026-12-14). A las personas no se les manda. Solo lleva los campos de `SEED_FIELDS`: la lista pública también trae `coursePaid` (link del contenido pago), que no debe quedar en el HTML. Con seed, un error de la API no se muestra: un curso recién desactivado puede verse hasta 5 min (la misma caché que ya da 200 al bot).
- **Sitemap con la API caída → 503, nunca 200 sin cursos.** El 25-12 Google leyó un sitemap de solo 4 URLs y lo dio por válido. Con 503 conserva el último bueno y reintenta (`renderSitemap` en `edge.ts`, un reintento). Una lista vacía de una API sana sí da 200.
- **La lógica y los tests van en `src/services/seo/`**, no en `functions/`: un `*.test.ts` dentro de `functions/` rompe el deploy.

## Verificar después de un cambio
- `npx vitest run src/services/seo`.
- En producción, el [Sharing Debugger de Meta](https://developers.facebook.com/tools/debug/) con una landing y un curso. También refresca la vista previa que Meta tenía guardada.
- `curl -A "WhatsApp/2" https://modista-app.com/cursos/<uuid> | grep og:` debe mostrar los datos del curso.
- `curl https://modista-app.com/sitemap.xml` debe listar los cursos.

## Monitoreo (Google Search Console)
- Propiedad de dominio `modista-app.com`, verificada por DNS (TXT `google-site-verification` en Cloudflare: no borrarlo). Panel: https://search.google.com/search-console?resource_id=sc-domain%3Amodista-app.com
- Sitemap `https://modista-app.com/sitemap.xml` enviado el 2026-11-29: Correcto, 14 páginas. Se vuelve a leer solo; no hace falta reenviarlo al sumar cursos.
- Qué mirar: **Páginas** (indexadas y por qué no), **Rendimiento** (búsquedas, clics, CTR), **Sitemaps** (que siga en Correcto).
- Los `Disallow: /` de más en `robots.txt` los agrega el robots.txt gestionado de Cloudflare: bloquean solo crawlers de entrenamiento de IA, no a Google.

## Pendiente
- Hay dos `<title>` en el navegador (el del HTML y el que agrega React 19); ya pasaba antes de este cambio y Google usa el correcto.
