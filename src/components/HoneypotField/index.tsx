import type { HoneypotFieldProps } from './types';

/**
 * Nombre del campo trampa. No debe parecer un dato que el navegador autocompleta:
 * con `website`, el autocompletado de TikTok/Facebook lo llenaba y la API bloqueaba a personas reales.
 * La API lee el mismo nombre (`api/controllers/inscriptions/honeypot.ts`).
 */
export const HONEYPOT_FIELD = 'alt_ref';

/**
 * Campo anti-bots invisible: los bots lo completan y el backend responde un éxito falso sin crear nada.
 * El `div hidden` (display:none) evita que el autocompletado lo llene; los bots que leen el HTML lo siguen viendo.
 */
export const HoneypotField = ({ value, onChange }: HoneypotFieldProps) => (
  <div hidden>
    <input
      type="text"
      name={HONEYPOT_FIELD}
      value={value}
      onChange={onChange}
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
    />
  </div>
);
