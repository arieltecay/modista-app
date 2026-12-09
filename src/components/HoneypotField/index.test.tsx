import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HONEYPOT_FIELD, HoneypotField } from './index';

/** Palabras que Chrome y los navegadores de TikTok/Instagram/Facebook reconocen para autocompletar. */
const AUTOFILL_HINTS = /web|url|site|home|company|org|mail|phone|tel|name|address|city|zip|postal|country|fax|card|birth/i;

describe('HoneypotField', () => {
  it('uses a name no browser autofills, so it stays empty for real people', () => {
    expect(HONEYPOT_FIELD).toBe('alt_ref');
    expect(HONEYPOT_FIELD).not.toMatch(AUTOFILL_HINTS);
  });

  it('renders a hidden input that people cannot reach', () => {
    const html = renderToStaticMarkup(<HoneypotField value="" onChange={() => undefined} />);

    expect(html).toContain(`name="${HONEYPOT_FIELD}"`);
    expect(html).toMatch(/^<div hidden="">/);
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('autoComplete="off"');
    expect(html).not.toContain('website');
  });
});
