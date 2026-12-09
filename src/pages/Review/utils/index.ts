import type { ReviewDraft, ReviewInvitationView, ReviewPageState, ReviewPath, SubmitResult } from '../types';

/** Same limits as the API (`models/Review/rules.ts`). */
export const COMMENT_MIN = 10;
export const COMMENT_MAX = 1000;

const PATH = /^\/resena\/([^/]+)(\/baja)?\/?$/;

/** Token and page of `/resena/<token>` or `/resena/<token>/baja`; an empty token means the link is not valid. */
export const parseReviewPath = (pathname: string): ReviewPath => {
  const match = pathname.match(PATH);
  return { token: match?.[1] ?? '', mode: match?.[2] ? 'unsubscribe' : 'review' };
};

/** The star clicked in the email (`?rating=N`), or 0 when there is none or it is not 1 to 5. */
export const ratingFromQuery = (search: string): number => {
  const rating = Number(new URLSearchParams(search).get('rating') || NaN);
  return Number.isInteger(rating) && rating >= 1 && rating <= 5 ? rating : 0;
};

/** First problem of the form, in the order the person fills it; null when it can be sent. */
export const reviewFormError = ({ rating, comment, avatarId }: ReviewDraft): string | null => {
  const length = comment.trim().length;
  if (!rating) return 'Elegí de 1 a 5 estrellas.';
  if (length < COMMENT_MIN) return `Contanos un poco más: al menos ${COMMENT_MIN} caracteres.`;
  if (length > COMMENT_MAX) return `Tu comentario puede tener hasta ${COMMENT_MAX} caracteres.`;
  if (!avatarId) return 'Elegí un avatar para acompañar tu reseña.';
  return null;
};

/** Page state for the loaded link: the form, "already reviewed" or "not valid". */
export const invitationState = (invitation: ReviewInvitationView | null): ReviewPageState => {
  if (!invitation) return { status: 'not_found' };
  return { status: invitation.alreadyReviewed ? 'already_reviewed' : 'form', invitation };
};

/** After sending: a new page state, or a message to show under the form. */
export const submitOutcome = (
  result: SubmitResult,
  invitation: ReviewInvitationView,
): { state: ReviewPageState } | { error: string } => {
  if (result.status === 'rejected') return { error: result.message };
  if (result.status === 'not_found') return { state: { status: 'not_found' } };
  return { state: { status: result.status, invitation } };
};
