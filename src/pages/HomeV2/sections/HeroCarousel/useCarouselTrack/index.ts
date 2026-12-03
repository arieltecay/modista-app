import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AUTOPLAY_DELAY_MS, FIRST_INTERACTION_EVENTS, canAutoplay, nextSlideIndex } from '../autoplay';
import type { CarouselTrack } from './types';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia?.(REDUCED_MOTION).matches === true;

/** Primera interacción de la página: ahí el navegador cierra el LCP. */
const useFirstInteraction = (): boolean => {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const arm = () => setArmed(true);
    FIRST_INTERACTION_EVENTS.forEach((type) => window.addEventListener(type, arm, { once: true, passive: true }));
    return () => FIRST_INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, arm));
  }, []);
  return armed;
};

const useDocumentHidden = (): boolean => {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return hidden;
};

/** Estado de la pista con scroll-snap: slide actual, navegación y autoplay. */
export const useCarouselTrack = (slideCount: number): CarouselTrack => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const armed = useFirstInteraction();
  const hidden = useDocumentHidden();

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, []);

  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (track && track.clientWidth > 0) setCurrent(Math.round(track.scrollLeft / track.clientWidth));
  }, []);

  const reducedMotion = prefersReducedMotion();
  const autoplay = canAutoplay({ slideCount, armed, paused: paused || hovered || focused, reducedMotion, hidden });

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
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      // Solo el foco de teclado pausa: un clic en un punto o en «Reanudar» también enfoca el botón.
      onFocus: (event: React.FocusEvent<HTMLElement>) => setFocused(event.target.matches(':focus-visible')),
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      },
    },
  };
};
