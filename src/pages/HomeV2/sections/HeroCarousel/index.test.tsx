import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import HeroCarousel from '.';
import CarouselControls from './CarouselControls';
import RemoteSlide from './RemoteSlide';
import { HOME_HERO_IMAGE_URL } from '../HeroSection/heroImage';
import type { RemoteSlideData } from './RemoteSlide/types';

const SLIDE: RemoteSlideData = {
  id: 's1',
  title: 'Curso de camisas',
  subtitle: 'Online y a tu ritmo',
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/v1/camisas.jpg',
  link: '/cursos/abc',
  buttonText: 'Ver curso',
};

const render = (node: React.ReactNode) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);
const count = (html: string, pattern: RegExp) => html.match(pattern)?.length ?? 0;

describe('HeroCarousel', () => {
  it('paints the static hero first, without waiting for the API', () => {
    const html = render(<HeroCarousel />);

    expect(html).toContain('aria-roledescription="carousel"');
    expect(html).toContain('Creá prendas únicas con tus propias manos');
    expect(html).toContain(HOME_HERO_IMAGE_URL);
    expect(html).toMatch(/fetchpriority="high"/i);
    expect(count(html, /<h1/g)).toBe(1);
  });

  it('never shows a spinner nor controls before the slides arrive', () => {
    const html = render(<HeroCarousel />);

    expect(html).not.toContain('animate-spin');
    expect(html).not.toContain('Cargando');
    expect(html).not.toContain('Pausar');
    expect(html).not.toContain('Ir a la novedad');
  });

  it('preloads the hero image from index.html with the exact URL the img asks for', () => {
    const indexHtml = readFileSync(new URL('../../../../../index.html', import.meta.url), 'utf8');

    expect(indexHtml).toContain(HOME_HERO_IMAGE_URL);
  });
});

describe('RemoteSlide', () => {
  it('uses an h2, a lazy image and a skeleton until the photo arrives', () => {
    const html = render(<RemoteSlide slide={SLIDE} index={1} total={3} isNext={false} isCurrent={false} />);

    expect(count(html, /<h1/g)).toBe(0);
    expect(html).toContain('<h2');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('data-skeleton');
    expect(html).toContain('aria-label="2 de 3"');
    expect(html).toContain('alt=""');
  });

  it('is inert (not read nor tabbable) while off-screen', () => {
    expect(render(<RemoteSlide slide={SLIDE} index={1} total={3} isNext={false} isCurrent={false} />)).toContain('inert=""');
    expect(render(<RemoteSlide slide={SLIDE} index={1} total={3} isNext={false} isCurrent />)).not.toContain('inert');
  });

  // El LCP solo cambia si aparece un elemento MÁS GRANDE: con la misma caja, rotar no lo afecta.
  it('shows its photo exactly as big as the hero photo, so rotating never changes the LCP', () => {
    const hero = render(<HeroCarousel />);
    const slide = render(<RemoteSlide slide={SLIDE} index={1} total={2} isNext={false} isCurrent />);
    const imgBox = (html: string) => html.match(/<img[^>]*>/)?.[0].match(/width="\d+"|height="\d+"|class="[^"]*"/g);

    expect(imgBox(slide)).toEqual(imgBox(hero));
  });

  it('asks for the image early when it is the next slide', () => {
    expect(render(<RemoteSlide slide={SLIDE} index={1} total={3} isNext isCurrent={false} />)).toContain('loading="eager"');
  });

  it('links inside the SPA for internal paths and with <a> for external URLs', () => {
    expect(render(<RemoteSlide slide={SLIDE} index={1} total={2} isNext={false} isCurrent />)).toContain('href="/cursos/abc"');

    const external = render(
      <RemoteSlide slide={{ ...SLIDE, link: 'https://wa.me/5493810000000' }} index={1} total={2} isNext={false} isCurrent />,
    );
    expect(external).toContain('href="https://wa.me/5493810000000"');
    expect(external).toContain('rel="noopener noreferrer"');
  });
});

describe('CarouselControls', () => {
  it('labels each dot, marks the current one and offers a pause button', () => {
    const html = render(
      <CarouselControls total={3} current={1} paused={false} showPause onSelect={() => undefined} onTogglePause={() => undefined} />,
    );

    expect(count(html, /aria-label="Ir a la novedad \d de 3"/g)).toBe(3);
    expect(html).toContain('aria-current="true"');
    expect(html).toContain('Pausar');
  });

  it('offers to resume when paused', () => {
    const html = render(
      <CarouselControls total={2} current={0} paused showPause onSelect={() => undefined} onTogglePause={() => undefined} />,
    );

    expect(html).toContain('Reanudar');
  });

  it('hides the pause button when nothing moves (prefers-reduced-motion)', () => {
    const html = render(
      <CarouselControls total={2} current={0} paused={false} showPause={false} onSelect={() => undefined} onTogglePause={() => undefined} />,
    );

    expect(html).not.toContain('Pausar');
  });
});
