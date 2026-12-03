import { useEffect, useState } from 'react';
import { getActiveSlides } from '../../../../../services/carousel/carouselService';
import type { ActiveSlide } from './types';

const IDLE_TIMEOUT_MS = 2000;
const FALLBACK_DELAY_MS = 1000;

/**
 * Pide las slides después del `load` y en un momento ocioso: la API nunca
 * compite con el hero. Ante error o timeout devuelve `[]` (sin spinner).
 */
export const useActiveSlides = (): ActiveSlide[] => {
  const [slides, setSlides] = useState<ActiveSlide[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const load = () => {
      void getActiveSlides(controller.signal).then((result) => {
        if (!controller.signal.aborted) setSlides(result);
      });
    };
    const schedule = () => {
      // Safari no tiene requestIdleCallback.
      if (typeof window.requestIdleCallback === 'function') idleId = window.requestIdleCallback(load, { timeout: IDLE_TIMEOUT_MS });
      else timeoutId = window.setTimeout(load, FALLBACK_DELAY_MS);
    };

    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    return () => {
      controller.abort();
      window.removeEventListener('load', schedule);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      window.clearTimeout(timeoutId);
    };
  }, []);

  return slides;
};
