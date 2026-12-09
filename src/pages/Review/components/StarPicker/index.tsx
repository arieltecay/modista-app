import type { StarPickerProps } from './types';

const LABELS = ['Muy malo', 'Malo', 'Bueno', 'Muy bueno', 'Excelente'];

/** 1 to 5 stars as a radio group: keyboard (arrows) and screen readers work without extra code. */
export const StarPicker = ({ value, onChange }: StarPickerProps) => (
  <fieldset>
    <legend className="mb-2 font-atelier-sans text-sm font-semibold text-atelier-ink">¿Cómo calificarías el curso?</legend>
    <div className="flex gap-1">
      {LABELS.map((label, index) => {
        const rating = index + 1;
        return (
          <label key={rating} className="cursor-pointer">
            <input
              type="radio"
              name="rating"
              value={rating}
              checked={value === rating}
              onChange={() => onChange(rating)}
              aria-label={`${rating} ${rating === 1 ? 'estrella' : 'estrellas'}: ${label}`}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`block rounded text-4xl leading-none transition-transform peer-focus-visible:ring-2 peer-focus-visible:ring-atelier-primary active:scale-90 ${
                rating <= value ? 'text-atelier-gold' : 'text-atelier-sage/40'
              }`}
            >
              ★
            </span>
          </label>
        );
      })}
    </div>
    <p aria-live="polite" className="mt-1 h-5 font-atelier-sans text-sm text-atelier-muted-text">
      {value ? LABELS[value - 1] : 'Tocá una estrella'}
    </p>
  </fieldset>
);
