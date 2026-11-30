import type { PageCopy } from './types';

export const SITE_URL = 'https://modista-app.com';
export const SITE_NAME = 'Modista App';
export const DEFAULT_DESCRIPTION =
  'Academia de costura y diseño. Cursos presenciales y online para aprender a crear tus propias prendas.';
export const DEFAULT_IMAGE =
  'https://res.cloudinary.com/ddfee9hht/image/upload/f_auto,q_auto,w_1200/v1775245847/modista_app/HomeMica.jpg';

/** Copy shared by each page's `<SEO>` and the HTML the edge serves to crawlers and link previews. */
export const PAGE_COPY = {
  '/': {
    title: 'Modista — Academia de Costura y Diseño',
    description:
      'Aprendé costura desde cero con Mica Guevara. Cursos online y talleres presenciales en Tucumán: moldería, alta costura y diseño de moda.',
  },
  '/cursos': {
    title: 'Cursos de Costura — Modista',
    description: 'Catálogo completo: cursos online de costura, moldería y diseño, y talleres presenciales en Tucumán.',
  },
  '/sobre-mi': {
    title: 'Sobre Mí',
    description:
      'Conoce a Mica Guevara, modista de alta costura y creadora de Modista App. Pasión por la enseñanza y el arte de la costura.',
  },
  '/tarifario': {
    title: 'Tarifario de Arreglos y Confección a Medida',
    description:
      'Precios de servicios de modista: dobladillos, cierres, botones, ajustes y confección a medida. Presupuesto sin cargo.',
  },
} as const satisfies Record<string, PageCopy>;

export type StaticPath = keyof typeof PAGE_COPY;

export const withSiteName = (title?: string): string => (title ? `${title} | ${SITE_NAME}` : SITE_NAME);
