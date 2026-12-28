import { describe, expect, it, vi } from 'vitest';
import { renderPage, renderSitemap } from './edge';

const API = 'https://api.test/api';
const BOT = { userAgent: 'WhatsApp/2.23.20.0' };
const HUMAN = { userAgent: 'Mozilla/5.0 (iPhone) Safari/604.1' };
const INDEX_HTML = '<html><head><title>Modista App</title></head><body></body></html>';
const COURSE = { uuid: 'c-1', title: 'Batas para todos', shortDescription: 'Batas paso a paso', status: 'active' };

const html = () =>
  new Response(INDEX_HTML, { headers: { 'content-type': 'text/html; charset=utf-8', etag: '"static"' } });
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });

describe('renderPage', () => {
  it('serves token pages (invoice, review) with no-referrer and noindex, without calling the API', async () => {
    for (const user of [HUMAN, BOT]) {
      for (const pathname of [`/resena/${'a'.repeat(64)}`, `/Resena/${'a'.repeat(64)}/baja`, `/factura/${'b'.repeat(64)}`]) {
        const fetchApi = vi.fn();
        const response = await renderPage({ ...user, pathname }, html(), fetchApi, API);
        expect(response.status, pathname).toBe(200);
        expect(response.headers.get('referrer-policy'), pathname).toBe('no-referrer');
        expect(response.headers.get('x-robots-tag'), pathname).toBe('noindex, nofollow');
        expect(await response.text()).toBe(INDEX_HTML);
        expect(fetchApi).not.toHaveBeenCalled();
      }
    }
  });

  it('leaves the headers of public pages alone', async () => {
    const response = await renderPage({ ...HUMAN, pathname: '/cursos' }, html(), vi.fn(), API);
    expect(response.headers.get('referrer-policy')).toBeNull();
  });

  it('writes the fixed copy of a known page without calling the API', async () => {
    const fetchApi = vi.fn();
    const response = await renderPage({ ...HUMAN, pathname: '/tarifario' }, html(), fetchApi, API);
    expect(await response.text()).toContain('Tarifario de Arreglos');
    expect(fetchApi).not.toHaveBeenCalled();
  });

  it('reads a course from the public list, never from /courses/:id (it fires CAPI)', async () => {
    const fetchApi = vi.fn().mockResolvedValue(json([COURSE]));
    const response = await renderPage({ ...BOT, pathname: '/cursos/c-1' }, html(), fetchApi, API);
    expect(fetchApi).toHaveBeenCalledWith(`${API}/courses`, expect.anything());
    expect(await response.text()).toContain('<title>Batas para todos | Modista App</title>');
  });

  it('sends the course data to crawlers so Google sees the page even if the API is slow (soft 404)', async () => {
    const fetchApi = vi.fn().mockResolvedValue(json([{ ...COURSE, price: 15000, coursePaid: 'https://drive/secret' }]));
    const text = await (await renderPage({ ...BOT, pathname: '/cursos/c-1' }, html(), fetchApi, API)).text();
    const seed = text.match(/<script id="seo-course" type="application\/json">(.*?)<\/script>/)?.[1];
    expect(JSON.parse(seed ?? 'null')).toMatchObject({ id: 'c-1', title: 'Batas para todos', price: 15000 });
    expect(text).not.toContain('coursePaid');
  });

  it('never sends course data on landings or fixed pages', async () => {
    const fetchApi = vi.fn().mockResolvedValue(json({ data: { landing: { customTitle: 'Camisas' }, course: COURSE } }));
    const landing = await (await renderPage({ ...BOT, pathname: '/lp/camisas' }, html(), fetchApi, API)).text();
    const page = await (await renderPage({ ...BOT, pathname: '/tarifario' }, html(), vi.fn(), API)).text();
    expect(landing).not.toContain('seo-course');
    expect(page).not.toContain('seo-course');
  });

  it('reads a landing from its public endpoint', async () => {
    const fetchApi = vi.fn().mockResolvedValue(json({ data: { landing: { customTitle: 'Camisas' }, course: COURSE } }));
    const response = await renderPage({ ...BOT, pathname: '/lp/camisas' }, html(), fetchApi, API);
    expect(fetchApi).toHaveBeenCalledWith(`${API}/landings/slug/camisas/full`, expect.anything());
    expect(await response.text()).toContain('Camisas | Modista App');
  });

  it('keeps the original page when the API fails or the course is missing', async () => {
    const failing = vi.fn().mockRejectedValue(new Error('down'));
    expect(await (await renderPage({ ...BOT, pathname: '/cursos/c-1' }, html(), failing, API)).text()).toBe(INDEX_HTML);
    const empty = vi.fn().mockResolvedValue(json([]));
    expect(await (await renderPage({ ...BOT, pathname: '/cursos/c-1' }, html(), empty, API)).text()).toBe(INDEX_HTML);
  });

  it('waits for a cold API start (~3 s on Vercel) before falling back to the generic shell', async () => {
    const coldApi = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((resolve, reject) => {
          const timer = setTimeout(() => resolve(json([COURSE])), 2000);
          init?.signal?.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(init.signal?.reason);
          });
        }),
    );
    const response = await renderPage({ ...BOT, pathname: '/cursos/c-1' }, html(), coldApi, API);
    expect(await response.text()).toContain('<title>Batas para todos | Modista App</title>');
  }, 10_000);

  it('does not touch routes without meta or non-HTML responses', async () => {
    const fetchApi = vi.fn();
    expect(await (await renderPage({ ...BOT, pathname: '/payment/success' }, html(), fetchApi, API)).text()).toBe(
      INDEX_HTML,
    );
    const notFound = new Response('x', { status: 404, headers: { 'content-type': 'text/html' } });
    expect((await renderPage({ ...BOT, pathname: '/tarifario' }, notFound, fetchApi, API)).status).toBe(404);
  });
});

describe('renderPage for inactive courses', () => {
  it('answers 404 to crawlers when the course is not in the public list (Search Console soft 404)', async () => {
    const fetchApi = vi.fn().mockResolvedValue(json([COURSE]));
    const response = await renderPage({ ...BOT, pathname: '/cursos/gone' }, html(), fetchApi, API);
    expect(response.status).toBe(404);
    expect(await response.text()).toBe(INDEX_HTML);
  });

  it('keeps 200 when the list is empty or the API fails: an outage must not deindex every course', async () => {
    const empty = vi.fn().mockResolvedValue(json([]));
    expect((await renderPage({ ...BOT, pathname: '/cursos/gone' }, html(), empty, API)).status).toBe(200);
    const failing = vi.fn().mockRejectedValue(new Error('down'));
    expect((await renderPage({ ...BOT, pathname: '/cursos/gone' }, html(), failing, API)).status).toBe(200);
  });
});

describe('renderPage for removed landings and unknown routes', () => {
  const json404 = (body: unknown) =>
    new Response(JSON.stringify(body), { status: 404, headers: { 'content-type': 'application/json' } });
  const apiNotFound = () => json404({ success: false, message: 'Landing Page no encontrada o inactiva' });

  it('answers 404 to crawlers when the API says the landing does not exist or is inactive', async () => {
    const fetchApi = vi.fn().mockResolvedValue(apiNotFound());
    const response = await renderPage({ ...BOT, pathname: '/lp/gone' }, html(), fetchApi, API);
    expect(response.status).toBe(404);
    expect(await response.text()).toBe(INDEX_HTML);
  });

  it('keeps 200 for a landing when the API fails or a 404 is not its own JSON answer', async () => {
    const failing = vi.fn().mockRejectedValue(new Error('down'));
    expect((await renderPage({ ...BOT, pathname: '/lp/gone' }, html(), failing, API)).status).toBe(200);
    const routing404 = vi.fn().mockResolvedValue(new Response('Cannot GET', { status: 404 }));
    expect((await renderPage({ ...BOT, pathname: '/lp/gone' }, html(), routing404, API)).status).toBe(200);
    // The API's catch-all for unknown paths also answers 404 with `success: false` (api/server.js).
    const catchAll = vi
      .fn()
      .mockResolvedValue(
        json404({ success: false, message: 'La ruta /api/landingz/slug/gone/full no existe en este servidor.' }),
      );
    expect((await renderPage({ ...BOT, pathname: '/lp/gone' }, html(), catchAll, API)).status).toBe(200);
  });

  it('answers 404 to crawlers on routes the app does not have, without calling the API', async () => {
    const fetchApi = vi.fn();
    const response = await renderPage({ ...BOT, pathname: '/blog/old-post' }, html(), fetchApi, API);
    expect(response.status).toBe(404);
    expect(fetchApi).not.toHaveBeenCalled();
  });

  it('treats /LP and /Cursos like their lowercase routes, as React Router does', async () => {
    const landing = vi
      .fn()
      .mockResolvedValue(json404({ success: false, message: 'Landing Page no encontrada o inactiva' }));
    expect((await renderPage({ ...BOT, pathname: '/LP/gone' }, html(), landing, API)).status).toBe(404);
    const courses = vi.fn().mockResolvedValue(json([COURSE]));
    const response = await renderPage({ ...BOT, pathname: '/Cursos/c-1' }, html(), courses, API);
    expect(await response.text()).toContain('<title>Batas para todos | Modista App</title>');
  });

  it('answers 404 when the landing exists but its course does not', async () => {
    const fetchApi = vi.fn().mockResolvedValue(json404({ success: false, message: 'Curso no encontrado' }));
    expect((await renderPage({ ...BOT, pathname: '/lp/paused' }, html(), fetchApi, API)).status).toBe(404);
  });

  it('keeps 200 for people on unknown routes: the SPA shows its own not-found page', async () => {
    const response = await renderPage({ ...HUMAN, pathname: '/blog/old-post' }, html(), vi.fn(), API);
    expect(response.status).toBe(200);
  });
});

describe('renderPage edge cases', () => {
  it('does not make people wait for the API on course and landing pages', async () => {
    const fetchApi = vi.fn();
    const response = await renderPage({ ...HUMAN, pathname: '/cursos/c-1' }, html(), fetchApi, API);
    expect(fetchApi).not.toHaveBeenCalled();
    expect(await response.text()).toBe(INDEX_HTML);
  });

  it('serves the page instead of crashing on a malformed URL', async () => {
    const response = await renderPage({ ...BOT, pathname: '/cursos/%E0' }, html(), vi.fn(), API);
    expect(await response.text()).toBe(INDEX_HTML);
  });

  it('ignores paths deeper than a course', async () => {
    const fetchApi = vi.fn();
    await renderPage({ ...BOT, pathname: '/cursos/c-1/extra' }, html(), fetchApi, API);
    expect(fetchApi).not.toHaveBeenCalled();
  });

  it('keeps the generic shell when the service worker precaches index.html (Cloudflare redirects it to /)', async () => {
    const response = await renderPage({ ...HUMAN, pathname: '/', fetchDest: 'empty' }, html(), vi.fn(), API);
    expect(await response.text()).toBe(INDEX_HTML);
  });

  it('writes the tags for document navigations', async () => {
    const response = await renderPage({ ...HUMAN, pathname: '/', fetchDest: 'document' }, html(), vi.fn(), API);
    expect(await response.text()).toContain('Academia de Costura');
  });

  it('drops the static validators so a stale 304 cannot hide new copy', async () => {
    const response = await renderPage({ ...HUMAN, pathname: '/tarifario' }, html(), vi.fn(), API);
    expect(response.headers.get('etag')).toBeNull();
  });
});

describe('renderSitemap', () => {
  it('serves XML with the courses', async () => {
    const response = await renderSitemap(vi.fn().mockResolvedValue(json([COURSE])), API);
    expect(response.headers.get('content-type')).toContain('application/xml');
    expect(await response.text()).toContain('/cursos/c-1');
  });

  it('retries once when the API fails and serves the courses', async () => {
    const fetchApi = vi.fn().mockRejectedValueOnce(new Error('timeout')).mockResolvedValue(json([COURSE]));
    const response = await renderSitemap(fetchApi, API);
    expect(fetchApi).toHaveBeenCalledTimes(2);
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('/cursos/c-1');
  });

  it('answers 503 instead of a sitemap without courses when the API keeps failing', async () => {
    const outages = [
      vi.fn().mockRejectedValue(new Error('down')),
      vi.fn().mockImplementation(async () => new Response('error', { status: 500 })),
      vi.fn().mockImplementation(async () => json({ message: 'not a list' })),
    ];
    for (const fetchApi of outages) {
      const response = await renderSitemap(fetchApi, API);
      expect(fetchApi).toHaveBeenCalledTimes(2);
      expect(response.status).toBe(503);
      expect(response.headers.get('retry-after')).toBe('600');
      expect(response.headers.get('cache-control')).toBe('no-store');
      expect(await response.text()).not.toContain('<urlset');
    }
  });

  it('serves the fixed pages when the API answers an empty list', async () => {
    const fetchApi = vi.fn().mockResolvedValue(json([]));
    const response = await renderSitemap(fetchApi, API);
    expect(fetchApi).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('/tarifario');
  });
});
