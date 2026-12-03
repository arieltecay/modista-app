import { getOptimizedUrl } from '../../../../utils/image-utils';

/** Medida de la foto de todas las slides: la del hero define la caja (4:5). */
export const HERO_IMAGE_SIZE = { width: 640, height: 800 } as const;

const MICA_HERO_IMAGE =
  'https://res.cloudinary.com/ddfee9hht/image/upload/v1775245847/modista_app/HomeMica.jpg';

/** URL exacta que pide el `<img>` del hero; `index.html` la precarga igual (lo controla el test). */
export const HOME_HERO_IMAGE_URL = getOptimizedUrl(MICA_HERO_IMAGE, HERO_IMAGE_SIZE.width, HERO_IMAGE_SIZE.height);
