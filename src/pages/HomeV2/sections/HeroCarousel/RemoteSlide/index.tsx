import React from 'react';
import { Link } from 'react-router-dom';
import { getOptimizedUrl } from '../../../../../utils/image-utils';
import { HERO_IMAGE_SIZE } from '../../HeroSection/heroImage';
import {
  SLIDE_CTA,
  SLIDE_GRID,
  SLIDE_IMAGE,
  SLIDE_MEDIA,
  SLIDE_MEDIA_FRAME,
  SLIDE_SUBTITLE,
  SLIDE_TEXT_COLUMN,
  SLIDE_TITLE,
} from '../../HeroSection/layout';
import { SLIDE_FRAME } from '../layout';
import type { RemoteSlideProps } from './types';

const isInternalLink = (link: string): boolean => link.startsWith('/') && !link.startsWith('//');

/**
 * Slide cargada desde la API. No suma altura: su contenido va en una capa absoluta,
 * así el alto del carrusel lo fija siempre el hero (sin CLS al llegar las slides).
 */
const RemoteSlide: React.FC<RemoteSlideProps> = ({ slide, index, total, isNext, isCurrent }) => (
  <div role="group" aria-roledescription="slide" aria-label={`${index + 1} de ${total}`} className={`${SLIDE_FRAME} relative`}
    inert={!isCurrent}
  >
    <div className="absolute inset-0 overflow-hidden">
      {/* content-center: en móvil (una columna) junta texto y foto en vez de repartir el alto del hero. */}
      <div className={`${SLIDE_GRID} h-full content-center`}>
        <div className={SLIDE_TEXT_COLUMN}>
          <h2 className={`${SLIDE_TITLE} line-clamp-3`}>{slide.title}</h2>
          {slide.subtitle && <p className={`${SLIDE_SUBTITLE} line-clamp-2`}>{slide.subtitle}</p>}
          {isInternalLink(slide.link) ? (
            <Link to={slide.link} className={SLIDE_CTA}>
              {slide.buttonText}
            </Link>
          ) : (
            <a href={slide.link} target="_blank" rel="noopener noreferrer" className={SLIDE_CTA}>
              {slide.buttonText}
            </a>
          )}
        </div>

        <div className={SLIDE_MEDIA}>
          <div className={SLIDE_MEDIA_FRAME} aria-hidden="true" />
          <div
            data-skeleton
            aria-hidden="true"
            className="absolute inset-0 rounded-[2rem] bg-atelier-sage/15 motion-safe:animate-pulse"
          />
          <img
            src={getOptimizedUrl(slide.imageUrl, HERO_IMAGE_SIZE.width, HERO_IMAGE_SIZE.height)}
            alt=""
            width={HERO_IMAGE_SIZE.width}
            height={HERO_IMAGE_SIZE.height}
            loading={isNext ? 'eager' : 'lazy'}
            decoding="async"
            className={SLIDE_IMAGE}
          />
        </div>
      </div>
    </div>
  </div>
);

export default RemoteSlide;
