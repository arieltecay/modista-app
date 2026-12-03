import React from 'react';
import HeroSection from '../HeroSection';
import { nextSlideIndex } from './autoplay';
import CarouselControls from './CarouselControls';
import { SLIDE_FRAME, TRACK } from './layout';
import RemoteSlide from './RemoteSlide';
import { useActiveSlides } from './useActiveSlides';
import { useCarouselTrack } from './useCarouselTrack';

/**
 * Carrusel de la home. La slide 1 es el hero estático (LCP); las de la API
 * (admin → Carrusel) se suman a la derecha cuando la página ya cargó.
 * Sin API, timeout o slides, se ve solo el hero, igual que antes.
 */
const HeroCarousel: React.FC = () => {
  const slides = useActiveSlides();
  const total = slides.length + 1;
  const { trackRef, current, paused, showPause, goTo, togglePause, onScroll, pauseHandlers } = useCarouselTrack(total);
  const next = nextSlideIndex(current, total);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Novedades de Modista"
      className="relative overflow-hidden bg-atelier-canvas"
      {...pauseHandlers}
    >
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-atelier-sage/10 rounded-full blur-3xl" aria-hidden="true" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-atelier-gold/10 rounded-full blur-3xl" aria-hidden="true" />

      <div ref={trackRef} onScroll={onScroll} className={`relative ${TRACK}`}>
        <div role="group" aria-roledescription="slide" aria-label={`1 de ${total}`} className={SLIDE_FRAME} inert={current !== 0}>
          <HeroSection />
        </div>
        {slides.map((slide, index) => (
          <RemoteSlide
            key={slide.id}
            slide={slide}
            index={index + 1}
            total={total}
            isNext={next === index + 1}
            isCurrent={current === index + 1}
          />
        ))}
      </div>

      {total > 1 && (
        <CarouselControls
          total={total}
          current={current}
          paused={paused}
          showPause={showPause}
          onSelect={goTo}
          onTogglePause={togglePause}
        />
      )}
    </section>
  );
};

export default HeroCarousel;
