import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CourseProvider } from '../../../context/CourseContext';
import { renderCourseSeed } from '../../../services/seo/courseSeed';
import { useCourseDetail } from './use-course-detail';

const SEED_HTML = renderCourseSeed({ id: 'c-1', title: 'Batas para todos', price: 15000 });

/** Fake `document` holding the edge seed, as a crawler receives it. */
const seededDocument = {
  getElementById: () => ({ textContent: SEED_HTML.replace(/^<script[^>]*>|<\/script>$/g, '') }),
};

const Probe = () => {
  const { course, loading, formattedPrice } = useCourseDetail();
  return <p>{loading ? 'loading' : `${course?.title} ${formattedPrice}`}</p>;
};

const renderAt = (path: string) =>
  renderToStaticMarkup(
    <CourseProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/cursos/:id" element={<Probe />} />
        </Routes>
      </MemoryRouter>
    </CourseProvider>,
  );

describe('useCourseDetail', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('renders the seeded course right away, without waiting for the API', () => {
    vi.stubGlobal('document', seededDocument);
    expect(renderAt('/cursos/c-1')).toContain('Batas para todos');
  });

  it('waits for the API when the seed is for another course or missing', () => {
    vi.stubGlobal('document', seededDocument);
    expect(renderAt('/cursos/c-2')).toContain('loading');
    // A person's browser: a real document without the seed.
    vi.stubGlobal('document', { getElementById: () => null });
    expect(renderAt('/cursos/c-1')).toContain('loading');
  });
});
