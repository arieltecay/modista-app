import React from 'react';
import { PAGE_COPY } from '../../services/seo/pages';
import SEO from '../../components/SEO';
import FaqSection from '../../components/FaqSection';
import V2Layout from '../../components/V2Layout';
import HeroCarousel from './sections/HeroCarousel';
import CoursesSection from './sections/CoursesSection';
import MethodSection from './sections/MethodSection';
import TestimonialsSection from './sections/TestimonialsSection';
import AboutSection from './sections/AboutSection';
import StitchDivider from '../LandingV2/components/StitchDivider';

/**
 * Home V2 — "Atelier Digital".
 * Ruta canónica `/`.
 * El reveal-on-scroll lo provee V2Layout (cubre también contenido async).
 */
const HomeV2: React.FC = () => {
  return (
    <V2Layout>
      <SEO {...PAGE_COPY['/']} />

      <HeroCarousel />

      <CoursesSection />

      <StitchDivider />

      <MethodSection />

      <TestimonialsSection />

      <StitchDivider />

      <AboutSection />

      <div className="bg-white">
        <FaqSection variant="light" />
      </div>
    </V2Layout>
  );
};

export default HomeV2;
