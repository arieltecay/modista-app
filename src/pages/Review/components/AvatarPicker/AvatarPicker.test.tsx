import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AvatarPicker } from './index';

describe('AvatarPicker', () => {
  it('shows the 12 avatars as radio options and marks the chosen one', () => {
    const html = renderToStaticMarkup(<AvatarPicker value="avatar-05" onChange={() => {}} />);

    expect(html.match(/type="radio"/g)).toHaveLength(12);
    expect(html).toContain('src="/avatars/avatar-12.svg"');
    expect(html).toMatch(/value="avatar-05"[^>]*checked=""|checked=""[^>]*value="avatar-05"/);
  });
});
