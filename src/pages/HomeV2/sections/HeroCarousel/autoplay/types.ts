export interface AutoplayState {
  /** Slides en total, contando el hero. */
  slideCount: number;
  /** El visitante ya interactuó (scroll, toque o tecla): el LCP quedó cerrado. */
  armed: boolean;
  /** Pausa por botón, hover o foco dentro del carrusel. */
  paused: boolean;
  reducedMotion: boolean;
  /** La pestaña no está visible. */
  hidden: boolean;
}
