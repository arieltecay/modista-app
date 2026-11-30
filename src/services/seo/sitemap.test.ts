import { describe, expect, it } from 'vitest';
import { buildSitemap } from './sitemap';
import { SITE_URL } from './pages';

describe('buildSitemap', () => {
  it('lists the fixed pages and every active course with its last update', () => {
    const xml = buildSitemap([
      { id: 'c-1', title: 'Activo', status: 'active', updatedAt: '2026-11-24T02:13:07.398Z' },
      { id: 'old', title: 'Inactivo', status: 'inactive' },
      { id: 'no-status', title: 'Sin estado' },
    ]);

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain(`<url><loc>${SITE_URL}/</loc></url>`);
    expect(xml).toContain(`<loc>${SITE_URL}/tarifario</loc>`);
    expect(xml).toContain(`<loc>${SITE_URL}/cursos/c-1</loc><lastmod>2026-11-24</lastmod>`);
    expect(xml).toContain(`<url><loc>${SITE_URL}/cursos/no-status</loc></url>`);
    expect(xml).not.toContain('/cursos/old');
  });

  it('still lists the fixed pages without courses', () => {
    expect(buildSitemap([]).match(/<url>/g)).toHaveLength(4);
  });
});
