/**
 * Clases compartidas por el hero, las slides del carrusel y el skeleton de la home.
 * Todas las slides usan la misma caja: si una imagen o un título más grande
 * apareciera en pantalla, podría convertirse en el LCP.
 */
export const SLIDE_GRID =
  'relative max-w-6xl mx-auto px-5 pt-14 pb-12 sm:pt-20 sm:pb-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center';

export const SLIDE_TEXT_COLUMN = 'text-center lg:text-left';

export const SLIDE_TITLE =
  'font-atelier-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] tracking-tight text-atelier-ink mb-5';

export const SLIDE_SUBTITLE =
  'text-base sm:text-lg text-[#444842] leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0 font-atelier-sans';

export const SLIDE_CTA =
  'w-full sm:w-auto inline-flex items-center justify-center bg-atelier-pop hover:bg-atelier-pop-dark text-white font-bold uppercase tracking-wide text-sm sm:text-base py-4 px-10 rounded-full shadow-lg shadow-atelier-pop/25 transition-all active:scale-[0.98] font-atelier-sans';

export const SLIDE_MEDIA = 'relative mx-auto w-full max-w-sm';

export const SLIDE_MEDIA_FRAME =
  'absolute inset-0 translate-x-3 translate-y-3 rounded-[2rem] border-2 border-dashed border-atelier-sage/50';

export const SLIDE_IMAGE = 'relative w-full aspect-[4/5] object-cover rounded-[2rem] shadow-xl shadow-atelier-primary/15';
