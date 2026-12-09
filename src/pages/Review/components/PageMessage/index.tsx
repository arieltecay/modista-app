import type { PageMessageProps } from './types';

const BUTTON = 'mt-6 inline-block rounded-full bg-atelier-pop px-6 py-3 font-atelier-sans text-sm font-bold text-white';

/** A centered result or error message of the review pages. */
export const PageMessage = ({ title, text, action, link }: PageMessageProps) => (
  <div role="alert" className="text-center">
    <h1 className="font-atelier-serif text-2xl font-semibold text-atelier-ink">{title}</h1>
    <p className="mt-2 font-atelier-sans text-atelier-muted-text">{text}</p>
    {action && (
      <button type="button" onClick={action.onClick} className={BUTTON}>
        {action.label}
      </button>
    )}
    {link && (
      <a href={link.href} className={BUTTON}>
        {link.label}
      </a>
    )}
  </div>
);
