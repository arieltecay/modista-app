/** Slide que entrega el hook (misma forma que consume el carrusel). */
export interface ActiveSlide {
  id: string;
  title: string;
  imageUrl: string;
  link: string;
  buttonText: string;
  subtitle?: string;
}
