# AGENTS.md — Modista App

Si está disponible, leer también el `AGENTS.md` del proyecto padre. Leer `docs/agent/traps.md` antes de modificar este frontend.

## Seguimiento de Meta `fbc`

- `src/utils/utm-tracking.ts` conserva un `+` literal del `fbclid` al construir `fbc`. Usar `URLSearchParams` directamente sobre la URL lo convierte en espacio. No quitar esta corrección ni transformar el identificador a minúsculas o recortarlo sin evidencia de un nuevo requisito y una prueba que lo justifique.
- Mantener `src/utils/utm-tracking.test.ts`: cubre `+` literal, `%2B` y la cookie `_fbc`. Si cambia el tratamiento de `fbclid`, ejecutar ese test y verificar el valor que llega a CAPI.
- La recepción de un evento sintético en Modista Web QA confirma el transporte, no la causa del aviso de producción ni una mejora de ventas. Antes de concluir que el problema se resolvió o de revertir la corrección, seguir el monitoreo posterior al despliegue en [docs/agent/meta-fbc-followup.md](docs/agent/meta-fbc-followup.md).

## SEO en el edge (meta tags y sitemap)

- `functions/[[path]].ts` escribe los meta tags de cada ruta en `index.html`; `functions/sitemap.xml.ts` genera el sitemap con los cursos activos. La lógica vive en `src/services/seo/`. No volver al sitemap estático ni quitar la inyección: sin ella, WhatsApp, Meta y Google ven solo "Modista App".
- No llamar a `GET /api/courses/:id` desde el edge (dispara CAPI). No hacer esperar a la API a las personas: solo los bots. El texto de `<SEO>` y el del edge salen de las mismas funciones (`text.ts`, `landing.ts`, `PAGE_COPY`); si difieren, React 19 duplica los tags.
- Antes de tocar esto, leer [docs/agent/seo-edge.md](docs/agent/seo-edge.md) y correr `npx vitest run src/services/seo`.


## Estructura de `src/utils`

- Toda utilidad nueva va en su propia carpeta: `src/utils/<nombre>/index.ts`, con su test (`<nombre>.test.ts`) y `types.ts` si los necesita. Nombre de carpeta en camelCase. Modelo: `src/utils/acquisition/`.
- Los archivos sueltos que ya existen (`couponCheck.ts`, `utm-tracking.ts`, etc.) son legacy: no moverlos de a uno; se ordenarán en un refactor completo aparte.
