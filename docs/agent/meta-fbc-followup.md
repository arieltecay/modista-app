# Meta `fbc`: corrección y seguimiento

## Estado al 29/11/2026

- **Desplegado el 29/11/2026 a las 12:49 ART:** Cloudflare Pages marcó `success` para `master` `447b65d` (deployment `3feba5e3-0295-41ac-b0ef-80ca1fcd20e2`). El sitio respondió 200, cargó la landing y el JS publicado contiene la corrección. Modista Pixel v2 (`912068635271914`) mostró el 27/11 el aviso «fbclid modificado en fbc» para Purchase, Lead e InitiateCheckout; indicó 2 % de Purchase afectados en la vista del 22–28/11.
- Causa posible reproducida localmente: `URLSearchParams` convertía un `+` literal del `fbclid` en espacio. `src/utils/utm-tracking.ts` ahora conserva ese carácter; `src/utils/utm-tracking.test.ts` cubre `+` literal, `%2B` y la cookie `_fbc`. No se ha demostrado que este caso explique los clics reales afectados.
- El 29/11, un `ViewContent` sintético (`qa_fbc_6f69992d-64f`) llegó a Modista Web QA (`1863039975828354`): Graph respondió `events_received: 1` y «Probar eventos» mostró «Identificador de clic» en datos de usuario. No prueba atribución a un anuncio real ni mejora de conversiones.

## Después del despliegue

1. Revisar en el conjunto **de producción** los eventos posteriores al 29/11/2026 12:49 ART; no mezclar el período previo. El diagnóstico puede seguir activo mientras incluya eventos de los últimos 3 días.
2. A las 72 horas y tras una semana completa, comprobar si aparecen **nuevas** incidencias de `fbc` en Purchase, Lead e InitiateCheckout, y anotar el porcentaje afectado y la calidad de coincidencia por evento. Línea base visible: 2 % de Purchase afectados en 22–28/11.
3. Si persiste, probar con un clic propio de un anuncio y consentimiento: comparar el `fbclid` de la URL con el sufijo de `_fbc`, `modista_utm_data.fbc`, `X-Meta-Fbc` y el valor enviado a CAPI. No registrar ni compartir IDs de clic de clientes. Mantener las señales sintéticas en Modista Web QA.

## Regla para cambios futuros

No convertir el `fbclid` a minúsculas, recortarlo ni reemplazar `+` por espacio. Conservar el test de regresión. Una mejor señal puede ayudar a Meta a atribuir y optimizar campañas; medir su efecto en resultados de anuncios por separado, sin atribuirle automáticamente un aumento de ventas.
