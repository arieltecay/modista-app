import React from 'react';
import { SLIDE_GRID, SLIDE_MEDIA, SLIDE_TEXT_COLUMN } from '../sections/HeroSection/layout';

const BLOCK = 'bg-atelier-sage/15 rounded-xl';

/**
 * Espera de la home mientras baja su código: la forma del header y del hero,
 * sin imágenes ni texto (no compite por el LCP) y sin spinner.
 */
const HomeSkeleton: React.FC = () => (
  <div data-home-skeleton className="min-h-screen bg-atelier-canvas motion-safe:animate-pulse" aria-busy="true" aria-label="Cargando…">
    <div className="h-[61px] border-b border-atelier-sage/15" />
    <div className={SLIDE_GRID}>
      <div className={SLIDE_TEXT_COLUMN}>
        <div className="h-7 w-56 rounded-full mx-auto lg:mx-0 mb-6 bg-atelier-sage/15" />
        <div className={`h-10 sm:h-12 lg:h-14 mb-3 ${BLOCK}`} />
        <div className={`h-10 sm:h-12 lg:h-14 w-3/4 mx-auto lg:mx-0 mb-5 ${BLOCK}`} />
        <div className={`h-5 max-w-lg mx-auto lg:mx-0 mb-2 ${BLOCK}`} />
        <div className={`h-5 w-2/3 mx-auto lg:mx-0 mb-8 ${BLOCK}`} />
        <div className="h-14 w-full sm:w-64 bg-atelier-sage/20 rounded-full mx-auto lg:mx-0" />
      </div>
      <div className={SLIDE_MEDIA}>
        <div className="w-full aspect-[4/5] bg-atelier-sage/15 rounded-[2rem]" />
      </div>
    </div>
  </div>
);

export default HomeSkeleton;
