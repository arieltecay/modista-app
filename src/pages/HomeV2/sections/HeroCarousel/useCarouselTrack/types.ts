import type React from 'react';

export interface CarouselTrack {
  trackRef: React.RefObject<HTMLDivElement | null>;
  current: number;
  /** Pausado por el botón (el foco de teclado pausa sin cambiar el botón). */
  paused: boolean;
  /** Con prefers-reduced-motion no hay autoplay: no se ofrece pausar. */
  showPause: boolean;
  goTo: (index: number) => void;
  togglePause: () => void;
  onScroll: () => void;
  /** El foco de teclado dentro del carrusel pausa el autoplay. */
  pauseHandlers: {
    onFocus: (event: React.FocusEvent<HTMLElement>) => void;
    onBlur: (event: React.FocusEvent<HTMLElement>) => void;
  };
}
