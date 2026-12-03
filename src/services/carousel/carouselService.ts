import { publicClient } from '../config/publicClient';
import type { ActiveSlideResponse, CarouselSlide } from './types';

/** Si la API no contesta en este tiempo, la home se queda solo con el hero estático. */
export const ACTIVE_SLIDES_TIMEOUT_MS = 4000;

const DEFAULT_BUTTON_TEXT = 'Ver más';

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const toSlide = (raw: ActiveSlideResponse | null): CarouselSlide | null => {
  const title = text(raw?.title);
  const imageUrl = text(raw?.imageUrl);
  const link = text(raw?.link);
  if (!raw || !title || !imageUrl || !link) return null;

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
      .filter((slide): slide is CarouselSlide => slide !== null);
  } catch {
    return [];
  }
};
