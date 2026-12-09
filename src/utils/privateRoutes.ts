/**
 * Rutas cuya URL contiene un token secreto: la factura (`/factura/<token>`) y el link de reseña
 * (`/resena/<token>` y su baja `/resena/<token>/baja`).
 * No deben cargar ni notificar a GTM, Pixel, Clarity ni al registro de visitas: ese token es la llave de acceso.
 * Evidencia del riesgo: `acquisition/tracker.ts` envía `pathname` y `reportWebVitals` lo manda al dataLayer.
 */
const PRIVATE_DOCUMENT_PREFIX = /^\/(?:factura\/[^/]+|resena\/[^/]+(?:\/baja)?)\/?$/;

export const isPrivateDocumentPath = (pathname: string): boolean => PRIVATE_DOCUMENT_PREFIX.test(pathname);
