import { publicClient } from '../config/publicClient';
import type { ActiveSlideResponse, CarouselSlide } from './types';

/** Si la API no contesta en este tiempo, la home se queda solo con el hero estático. */
export const ACTIVE_SLIDES_TIMEOUT_MS = 4000;

/** Slides de la API que se muestran como máximo (más el hero): con más, los puntos no entran en móvil. */
export const MAX_SLIDES = 5;

const DEFAULT_BUTTON_TEXT = 'Ver más';

/**
 * Ruta interna (`/…`, sin `//` ni `\`, que el navegador resuelve como otro dominio)
 * o URL `http(s)`. Cualquier otro link del admin descarta la slide.
 */
const isSafeLink = (link: string): boolean => {
  // El parser de URL borra tabs y saltos de línea: "/\t/host" terminaría en otro dominio.
  if ([...link].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) return false;
  if (link.startsWith('/')) return !link.startsWith('//') && !link.includes('\\');
  try {
    return ['http:', 'https:'].includes(new URL(link).protocol);
  } catch {
    return false;
  }
};

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const toSlide = (raw: ActiveSlideResponse | null): CarouselSlide | null => {
  const title = text(raw?.title);
  const imageUrl = text(raw?.imageUrl);
  const link = text(raw?.link);
  if (!raw || !title || !imageUrl || !isSafeLink(link)) return null;

  const subtitle = text(raw.subtitle);
  return {
    id: String(raw._id ?? `${title}-${link}`),
    title,
    imageUrl,
    link,
    buttonText: text(raw.buttonText) || DEFAULT_BUTTON_TEXT,
    ...(subtitle ? { subtitle } : {}),
  };
};

/**
 * Slides vigentes de la home. Nunca lanza: ante error, timeout o respuesta
 * inesperada devuelve `[]` y la home queda igual que sin carrusel.
 */
export const getActiveSlides = async (signal?: AbortSignal): Promise<CarouselSlide[]> => {
  try {
    const data: unknown = await publicClient.get('/carousel/active', { signal, timeout: ACTIVE_SLIDES_TIMEOUT_MS });
    if (!Array.isArray(data)) return [];
    return data
      .map((item: ActiveSlideResponse | null) => toSlide(item))
      .filter((slide): slide is CarouselSlide => slide !== null)
      .slice(0, MAX_SLIDES);
  } catch {
    return [];
  }
};
