import type { StarRowProps } from './types';

import { formatRating } from './format';

/** Read-only stars: one label for screen readers, the glyphs are decoration. */
export const StarRow = ({ value, size = 'sm' }: StarRowProps) => (
  <span role="img" aria-label={`${formatRating(value)} de 5 estrellas`} className={`inline-flex gap-0.5 ${size === 'lg' ? 'text-2xl' : 'text-sm'}`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span key={star} aria-hidden="true" className={star <= Math.round(value) ? 'text-atelier-gold' : 'text-atelier-sage/40'}>
        ★
      </span>
    ))}
  </span>
);
