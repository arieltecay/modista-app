export interface RemoteSlideData {
  id: string;
  title: string;
  imageUrl: string;
  link: string;
  buttonText: string;
  subtitle?: string;
}

export interface RemoteSlideProps {
  slide: RemoteSlideData;
  /** Posición en el carrusel (el hero es la 0). */
  index: number;
  total: number;
  /** Es la que sigue: su foto se pide ya, para que esté lista al avanzar. */
  isNext: boolean;
  /** Fuera de pantalla queda `inert`: ni el lector ni el tabulador entran. */
  isCurrent: boolean;
}
