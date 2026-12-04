export interface AutoplayState {
  /** Slides en total, contando el hero. */
  slideCount: number;
  /** Pausa por el botón o por foco de teclado dentro del carrusel. */
  paused: boolean;
  reducedMotion: boolean;
  /** La pestaña no está visible. */
  hidden: boolean;
}
