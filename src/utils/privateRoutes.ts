/**
 * Rutas cuya URL contiene un token secreto: la factura (`/factura/<token>`) y el link de reseña
 * (`/resena/<token>` y su baja `/resena/<token>/baja`).
 * No deben cargar ni notificar a GTM, Pixel, Clarity ni al registro de visitas: ese token es la llave de acceso.
 * Evidencia del riesgo: `acquisition/tracker.ts` envía `pathname` y `reportWebVitals` lo manda al dataLayer.
 */
/**
 * Fails closed: any casing or extra segment under these prefixes counts as private, because React Router
 * matches case-insensitively and would otherwise mount `App` (and its trackers) with the token in the url.
 */
const PRIVATE_DOCUMENT_PREFIX = /^\/(factura|resena)\/./i;

export type PrivateDocumentKind = 'invoice' | 'review';

/** Which standalone page `main.jsx` mounts for this url; null for the public site. */
export const privateDocumentKind = (pathname: string): PrivateDocumentKind | null => {
  const section = pathname.match(PRIVATE_DOCUMENT_PREFIX)?.[1]?.toLowerCase();
  if (!section) return null;
  return section === 'resena' ? 'review' : 'invoice';
};

export const isPrivateDocumentPath = (pathname: string): boolean => privateDocumentKind(pathname) !== null;
