import { useEffect, useState } from 'react';
import { getActiveSlides } from '../../../../../services/carousel/carouselService';
import { browserLoadEnvironment, scheduleAfterLoad } from '../scheduleAfterLoad';
import type { ActiveSlide } from './types';

/**
 * Pide las slides después del `load` y en un momento ocioso: la API nunca
 * compite con el hero. Ante error o timeout devuelve `[]` (sin spinner).
 */
export const useActiveSlides = (): ActiveSlide[] => {
  const [slides, setSlides] = useState<ActiveSlide[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const cancel = scheduleAfterLoad(browserLoadEnvironment(), () => {
      void getActiveSlides(controller.signal).then((result) => {
        if (!controller.signal.aborted) setSlides(result);
      });
    });

    return () => {
      controller.abort();
      cancel();
    };
  }, []);

  return slides;
};
