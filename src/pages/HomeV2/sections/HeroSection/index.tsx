import React from 'react';
import { Link } from 'react-router-dom';
import { HERO_IMAGE_SIZE, HOME_HERO_IMAGE_URL } from './heroImage';
import {
  SLIDE_CTA,
  SLIDE_GRID,
  SLIDE_IMAGE,
  SLIDE_MEDIA,
  SLIDE_MEDIA_FRAME,
  SLIDE_SUBTITLE,
  SLIDE_TEXT_COLUMN,
  SLIDE_TITLE,
} from './layout';

/**
 * Hero editorial de la Home v2 ("Atelier Digital"): primera slide del carrusel.
 * Está en el bundle y no espera a la API: es el LCP de la home (foto precargada en `index.html`).
 */
const HeroSection: React.FC = () => (
  <div className={SLIDE_GRID}>
    <div className={SLIDE_TEXT_COLUMN}>
      <p className="inline-block bg-atelier-primary/10 border border-atelier-primary/25 text-atelier-primary text-xs font-semibold px-4 py-1.5 rounded-full mb-6 font-atelier-sans tracking-wide">
        Academia de costura · Tucumán & online
      </p>
      <h1 className={SLIDE_TITLE}>Creá prendas únicas con tus propias manos</h1>
      <p className={SLIDE_SUBTITLE}>
        Cursos de costura, moldería y diseño paso a paso. Para quien empieza de cero y para quien quiere perfeccionarse.
      </p>
      <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
        <Link to="/cursos" className={SLIDE_CTA}>
          Ver cursos disponibles
        </Link>
        <a
          href="#metodo"
          className="text-atelier-primary font-semibold text-sm underline underline-offset-4 decoration-atelier-sage/60 hover:decoration-atelier-primary font-atelier-sans"
        >
          Cómo funciona ↓
        </a>
      </div>
    </div>

    <div className={SLIDE_MEDIA}>
      <div className={SLIDE_MEDIA_FRAME} aria-hidden="true" />
      <img
        src={HOME_HERO_IMAGE_URL}
        alt="Mica Guevara, modista e instructora, en su taller"
        width={HERO_IMAGE_SIZE.width}
        height={HERO_IMAGE_SIZE.height}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className={SLIDE_IMAGE}
      />
    </div>
  </div>
);

export default HeroSection;
