import type React from 'react';

export interface CarouselTrack {
  trackRef: React.RefObject<HTMLDivElement | null>;
  current: number;
  /** Pausado por el botón (hover y foco pausan sin cambiar el botón). */
  paused: boolean;
  /** Con prefers-reduced-motion no hay autoplay: no se ofrece pausar. */
  showPause: boolean;
  goTo: (index: number) => void;
  togglePause: () => void;
  onScroll: () => void;
  /** Hover y foco dentro del carrusel pausan el autoplay. */
  pauseHandlers: {
    onPointerEnter: () => void;
    onPointerLeave: () => void;
    onFocus: (event: React.FocusEvent<HTMLElement>) => void;
    onBlur: (event: React.FocusEvent<HTMLElement>) => void;
  };
}
