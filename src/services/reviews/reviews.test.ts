import { afterEach, describe, expect, it, vi } from 'vitest';
import { getReviewInvitation, submitReview, unsubscribeFromReviews } from './index';

const TOKEN = 'b'.repeat(64);
const INPUT = { rating: 5, comment: 'Me encantó el curso', avatarId: 'avatar-03', alt_ref: '' };

const respond = (status: number, body: unknown = {}) =>
  vi.fn().mockResolvedValue({ status, ok: status >= 200 && status < 300, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe('getReviewInvitation', () => {
  it('asks without credentials, referrer or cache: the token is the key', async () => {
    const fetchMock = respond(200, { courseId: 'c1', courseTitle: 'Camisas', displayName: 'Ana P.', alreadyReviewed: false });
    vi.stubGlobal('fetch', fetchMock);

    expect(await getReviewInvitation(TOKEN)).toEqual({ courseId: 'c1', courseTitle: 'Camisas', displayName: 'Ana P.', alreadyReviewed: false });
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(new RegExp(`/api/reviews/token/${TOKEN}$`));
    expect(options).toMatchObject({ credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' });
  });

  it('returns null for an unknown link and never calls the API for something that is not a token', async () => {
    vi.stubGlobal('fetch', respond(404));
    expect(await getReviewInvitation(TOKEN)).toBeNull();

    const fetchMock = respond(200);
    vi.stubGlobal('fetch', fetchMock);
    expect(await getReviewInvitation('../admin')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws on any other failure, so the page can offer to retry', async () => {
    vi.stubGlobal('fetch', respond(500));
    await expect(getReviewInvitation(TOKEN)).rejects.toThrow(/500/);
  });
});

describe('submitReview', () => {
  it('posts the review as JSON and reports it saved', async () => {
    const fetchMock = respond(201, { success: true, status: 'pending' });
    vi.stubGlobal('fetch', fetchMock);

    expect(await submitReview(TOKEN, INPUT)).toEqual({ status: 'saved' });
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(new RegExp(`/api/reviews/token/${TOKEN}$`));
    expect(options).toMatchObject({ method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer' });
    expect(JSON.parse(options.body)).toEqual(INPUT);
  });

  it('tells apart an existing review, an unknown link and a rejected one', async () => {
    vi.stubGlobal('fetch', respond(409, { message: 'Ya dejaste tu reseña' }));
    expect(await submitReview(TOKEN, INPUT)).toEqual({ status: 'already_reviewed' });

    vi.stubGlobal('fetch', respond(404));
    expect(await submitReview(TOKEN, INPUT)).toEqual({ status: 'not_found' });

    vi.stubGlobal('fetch', respond(400, { message: 'Datos inválidos: comment' }));
    expect(await submitReview(TOKEN, INPUT)).toEqual({ status: 'rejected', message: 'Datos inválidos: comment' });

    vi.stubGlobal('fetch', respond(429, {}));
    expect(await submitReview(TOKEN, INPUT)).toEqual({ status: 'rejected', message: expect.stringMatching(/intentos/) });
  });

  it('throws on a server or network failure', async () => {
    vi.stubGlobal('fetch', respond(502));
    await expect(submitReview(TOKEN, INPUT)).rejects.toThrow(/502/);
  });
});

describe('unsubscribeFromReviews', () => {
  it('is true once the API accepts, false for an unknown link', async () => {
    const fetchMock = respond(200, { success: true });
    vi.stubGlobal('fetch', fetchMock);
    expect(await unsubscribeFromReviews(TOKEN)).toBe(true);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(new RegExp(`/api/reviews/token/${TOKEN}/unsubscribe$`));
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'POST', credentials: 'omit' });

    vi.stubGlobal('fetch', respond(404));
    expect(await unsubscribeFromReviews(TOKEN)).toBe(false);
  });
});

describe('getCourseReviews', () => {
  it('asks the public list of one course, 10 at a time', async () => {
    const { publicClient } = await import('../config/publicClient');
    const get = vi.spyOn(publicClient, 'get').mockResolvedValue({ summary: { average: null, count: 0 }, items: [], total: 0 });
    const { getCourseReviews } = await import('./index');

    await getCourseReviews('course-uuid', 2);

    expect(get).toHaveBeenCalledWith('/reviews', { params: { courseId: 'course-uuid', page: 2, limit: 10 } });
    get.mockRestore();
  });
});
