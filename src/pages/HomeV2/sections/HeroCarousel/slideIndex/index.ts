/** Slide visible según el scroll de la pista. Sin ancho (oculta o sin layout) conserva la actual. */
export const slideIndexFromScroll = (scrollLeft: number, trackWidth: number, current: number): number =>
  trackWidth > 0 ? Math.round(scrollLeft / trackWidth) : current;
