import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('../config/publicClient', () => ({ publicClient: api }));

import { ACTIVE_SLIDES_TIMEOUT_MS, MAX_SLIDES, getActiveSlides } from './carouselService';

const IMAGE = 'https://res.cloudinary.com/demo/image/upload/v1/camisas.jpg';

describe('getActiveSlides', () => {
  beforeEach(() => api.get.mockReset());

  it('asks the public endpoint with a timeout, so a slow API never holds the home', async () => {
    api.get.mockResolvedValue([]);
    const signal = new AbortController().signal;

    await getActiveSlides(signal);

    expect(api.get).toHaveBeenCalledWith('/carousel/active', { signal, timeout: ACTIVE_SLIDES_TIMEOUT_MS });
  });

  it('keeps the fields the home shows and defaults the button text', async () => {
    api.get.mockResolvedValue([
      { _id: 's1', title: 'Camisas', subtitle: 'Online', imageUrl: IMAGE, link: '/cursos/abc', buttonText: 'Ver curso', order: 0 },
      { _id: 's2', title: 'Pantalón', imageUrl: IMAGE, link: '/cursos/def', order: 1 },
    ]);

    expect(await getActiveSlides()).toEqual([
      { id: 's1', title: 'Camisas', subtitle: 'Online', imageUrl: IMAGE, link: '/cursos/abc', buttonText: 'Ver curso' },
      { id: 's2', title: 'Pantalón', imageUrl: IMAGE, link: '/cursos/def', buttonText: 'Ver más' },
    ]);
  });

  it('drops slides without title, image or link', async () => {
    api.get.mockResolvedValue([
      { _id: 's1', title: '', imageUrl: IMAGE, link: '/x' },
      { _id: 's2', title: 'Sin imagen', link: '/x' },
      { _id: 's3', title: 'Sin link', imageUrl: IMAGE },
      null,
    ]);

    expect(await getActiveSlides()).toEqual([]);
  });

  it('keeps internal paths and http(s) URLs, and drops links that would go somewhere unexpected', async () => {
    const withLink = (link: string, id: string) => ({ _id: id, title: 'Slide', imageUrl: IMAGE, link });
    api.get.mockResolvedValue([
      withLink('/cursos/abc', 'ok-internal'),
      withLink('https://wa.me/5493810000000', 'ok-external'),
      withLink('/\\example.com', 'backslash'),
      withLink('//example.com', 'protocol-relative'),
      withLink('cursos/abc', 'relative'),
      withLink('www.instagram.com/modista', 'no-scheme'),
      withLink('data:text/html,hola', 'data'),
      withLink('mailto:hola@example.com', 'mailto'),
      withLink('/\t/example.com', 'tab'),
      withLink('/\n/example.com', 'newline'),
    ]);

    expect((await getActiveSlides()).map((slide) => slide.id)).toEqual(['ok-internal', 'ok-external']);
  });

  it(`shows at most ${MAX_SLIDES} slides from the API, in the order it sent them`, async () => {
    api.get.mockResolvedValue(
      Array.from({ length: MAX_SLIDES + 4 }, (_, i) => ({ _id: `s${i}`, title: 'Slide', imageUrl: IMAGE, link: '/cursos' })),
    );

    const slides = await getActiveSlides();
    expect(slides).toHaveLength(MAX_SLIDES);
    expect(slides[0].id).toBe('s0');
  });

  it('returns no slides when the API fails or answers something else', async () => {
    api.get.mockRejectedValueOnce(new Error('timeout of 4000ms exceeded'));
    expect(await getActiveSlides()).toEqual([]);

    api.get.mockResolvedValueOnce({ message: 'oops' });
    expect(await getActiveSlides()).toEqual([]);
  });
});
