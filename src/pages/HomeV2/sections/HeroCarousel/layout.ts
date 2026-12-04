/** Pista horizontal con scroll-snap nativo (sin librería de carrusel). */
export const TRACK =
  'flex overflow-x-auto snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

/** Cada slide ocupa todo el ancho de la pista. */
export const SLIDE_FRAME = 'w-full shrink-0 snap-start';
