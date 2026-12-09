import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StarPicker } from './index';

describe('StarPicker', () => {
  it('offers 5 named radio options and marks the chosen one', () => {
    const html = renderToStaticMarkup(<StarPicker value={4} onChange={() => {}} />);

    expect(html.match(/type="radio"/g)).toHaveLength(5);
    expect(html).toContain('aria-label="4 estrellas: Muy bueno"');
    expect(html).toMatch(/value="4"[^>]*checked=""|checked=""[^>]*value="4"/);
    expect(html).toContain('Muy bueno');
  });

  it('has nothing chosen and no caption when the person has not picked yet', () => {
    const html = renderToStaticMarkup(<StarPicker value={0} onChange={() => {}} />);
    expect(html).not.toContain('checked');
    expect(html).toContain('Tocá una estrella');
  });
});
