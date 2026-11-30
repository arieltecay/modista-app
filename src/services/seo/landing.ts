import type { PageCopy, SeoLanding } from './types';

export const CAMISAS_PRESALE_SLUG = 'curso-online-de-camisas';

const CAMISAS_PRESALE_DESCRIPTION =
  'Aprendé a crear una camisa a medida y a confeccionar distintos tipos de cuellos, paso a paso y con explicaciones claras. Inscribite hoy en la preventa y el 23 de noviembre recibirás acceso completo a todas las clases grabadas, para avanzar a tu ritmo y sin vencimiento.';

/** Minimal course copy a landing falls back to. */
interface LandingCourseCopy {
  title: string;
  shortDescription?: string;
}

/** Copy of a landing, shared by the page and the edge preview. */
export const getLandingCopy = (slug: string, landing: SeoLanding, course: LandingCourseCopy): PageCopy => ({
  title: landing.customTitle || course.title,
  description:
    landing.customDescription ||
    (slug === CAMISAS_PRESALE_SLUG ? CAMISAS_PRESALE_DESCRIPTION : course.shortDescription || ''),
});
