/** Slide tal como la muestra la home. */
export interface CarouselSlide {
  id: string;
  title: string;
  imageUrl: string;
  /** Ruta interna (`/cursos/...`) o URL externa. */
  link: string;
  buttonText: string;
  subtitle?: string;
}

/** Lo que responde `GET /api/carousel/active` (sin validar). */
export interface ActiveSlideResponse {
  _id?: unknown;
  title?: unknown;
  subtitle?: unknown;
  imageUrl?: unknown;
  link?: unknown;
  buttonText?: unknown;
}
