import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AUTOPLAY_DELAY_MS, canAutoplay, nextSlideIndex } from '../autoplay';
import { slideIndexFromScroll } from '../slideIndex';
import type { CarouselTrack } from './types';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia?.(REDUCED_MOTION).matches === true;

const useDocumentHidden = (): boolean => {
  // Una pestaña abierta en segundo plano arranca oculta: sin esto, el carrusel avanzaba antes de verse.
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return hidden;
};

/** Safari < 15.4 no conoce `:focus-visible` (lanza): ahí cualquier foco pausa. */
const isKeyboardFocus = (target: Element): boolean => {
  try {
    return target.matches(':focus-visible');
  } catch {
    return true;
  }
};

/** Estado de la pista con scroll-snap: slide actual, navegación y autoplay. */
export const useCarouselTrack = (slideCount: number): CarouselTrack => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const hidden = useDocumentHidden();

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, []);

  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (track) setCurrent((current) => slideIndexFromScroll(track.scrollLeft, track.clientWidth, current));
  }, []);

  const reducedMotion = prefersReducedMotion();
  const autoplay = canAutoplay({ slideCount, paused: paused || focused, reducedMotion, hidden });

  useEffect(() => {
    if (!autoplay) return;
    const timeoutId = window.setTimeout(() => goTo(nextSlideIndex(current, slideCount)), AUTOPLAY_DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, [autoplay, current, slideCount, goTo]);

  return {
    trackRef,
    current,
    paused,
    showPause: !reducedMotion,
    goTo,
    togglePause: () => setPaused((value) => !value),
    onScroll,
    pauseHandlers: {
      // Solo el foco de teclado pausa: un clic en un punto o en «Reanudar» también enfoca el botón.
      onFocus: (event: React.FocusEvent<HTMLElement>) => setFocused(isKeyboardFocus(event.target)),
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      },
    },
  };
};
