import { publicClient } from '../config/publicClient';
import type { CourseReviews, ReviewInput, ReviewInvitation, SubmitReviewResult } from './types';

const TOKEN = /^[a-f0-9]{64}$/;
const TOO_MANY = 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.';

/**
 * Same rules as the invoice link: plain `fetch`, no session, Meta cookies or tracking headers,
 * and the token never travels in the `Referer`.
 */
const tokenRequest = (token: string, path = '', body?: unknown): Promise<Response> =>
  fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/reviews/token/${token}${path}`, {
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    ...(body === undefined
      ? {}
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });

const failure = (response: Response): Error => new Error(`No se pudo completar el pedido (HTTP ${response.status})`);

/** The course and public name for the link; null if the link does not exist. Throws on any other failure. */
export const getReviewInvitation = async (token: string): Promise<ReviewInvitation | null> => {
  if (!TOKEN.test(token)) return null;
  const response = await tokenRequest(token);
  if (response.status === 404) return null;
  if (!response.ok) throw failure(response);
  return response.json();
};

/** Stores the review as pending. Throws only on server or network failures, so the form can retry. */
export const submitReview = async (token: string, input: ReviewInput): Promise<SubmitReviewResult> => {
  if (!TOKEN.test(token)) return { status: 'not_found' };
  const response = await tokenRequest(token, '', input);
  if (response.ok) return { status: 'saved' };
  if (response.status === 409) return { status: 'already_reviewed' };
  if (response.status === 404) return { status: 'not_found' };
  if (response.status === 429) return { status: 'rejected', message: TOO_MANY };
  if (response.status === 400) {
    const { message } = (await response.json().catch(() => ({}))) as { message?: string };
    return { status: 'rejected', message: message || 'Revisá los datos e intentá de nuevo.' };
  }
  throw failure(response);
};

/** "No quiero recibir más": true once the API accepted it, false for an unknown link. */
export const unsubscribeFromReviews = async (token: string): Promise<boolean> => {
  if (!TOKEN.test(token)) return false;
  const response = await tokenRequest(token, '/unsubscribe', {});
  if (response.status === 404) return false;
  if (!response.ok) throw failure(response);
  return true;
};

/** Approved reviews of a course with their average (public, cached by the CDN). */
export const getCourseReviews = (courseId: string, page = 1): Promise<CourseReviews> =>
  publicClient.get('/reviews', { params: { courseId, page, limit: 10 } });
