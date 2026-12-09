import { describe, expect, it } from 'vitest';
import { invitationState, parseReviewPath, ratingFromQuery, reviewFormError, submitOutcome } from './index';

const TOKEN = 'c'.repeat(64);

describe('parseReviewPath', () => {
  it('reads the token and whether it is the unsubscribe page', () => {
    expect(parseReviewPath(`/resena/${TOKEN}`)).toEqual({ token: TOKEN, mode: 'review' });
    expect(parseReviewPath(`/resena/${TOKEN}/`)).toEqual({ token: TOKEN, mode: 'review' });
    expect(parseReviewPath(`/resena/${TOKEN}/baja`)).toEqual({ token: TOKEN, mode: 'unsubscribe' });
  });

  it('accepts the casing a mail client may change, but not extra segments', () => {
    expect(parseReviewPath(`/Resena/${TOKEN}/BAJA`)).toEqual({ token: TOKEN, mode: 'unsubscribe' });
    expect(parseReviewPath(`/resena/${TOKEN}//`)).toEqual({ token: TOKEN, mode: 'review' });
    expect(parseReviewPath(`/resena/${TOKEN}/baja/x`).token).toBe('');
  });

  it('gives an empty token for anything else, so the page shows "link not valid"', () => {
    expect(parseReviewPath('/resena')).toEqual({ token: '', mode: 'review' });
  });
});

describe('ratingFromQuery', () => {
  it('preselects the star the person clicked in the email', () => {
    expect(ratingFromQuery('?rating=4')).toBe(4);
    expect(ratingFromQuery('?utm_source=mail&rating=5')).toBe(5);
  });

  it('ignores anything that is not 1 to 5', () => {
    for (const search of ['', '?rating=0', '?rating=6', '?rating=3.5', '?rating=abc', '?rating=']) {
      expect(ratingFromQuery(search), search).toBe(0);
    }
  });
});

describe('reviewFormError', () => {
  const valid = { rating: 5, comment: 'Aprendí muchísimo con el curso', avatarId: 'avatar-01' };

  it('accepts a complete review', () => {
    expect(reviewFormError(valid)).toBeNull();
  });

  it('asks for the missing piece, in the order of the form', () => {
    expect(reviewFormError({ ...valid, rating: 0 })).toMatch(/estrellas/);
    expect(reviewFormError({ ...valid, comment: '  corto   ' })).toMatch(/10 caracteres/);
    expect(reviewFormError({ ...valid, comment: 'x'.repeat(1001) })).toMatch(/1000/);
    expect(reviewFormError({ ...valid, avatarId: '' })).toMatch(/avatar/);
  });
});

describe('submitOutcome', () => {
  const invitation = { courseId: 'c1', courseTitle: 'Camisas', displayName: 'Ana P.', alreadyReviewed: false };

  it('moves the page to its final state, or keeps the form with a message', () => {
    expect(submitOutcome({ status: 'saved' }, invitation)).toEqual({ state: { status: 'saved', invitation } });
    expect(submitOutcome({ status: 'already_reviewed' }, invitation)).toEqual({ state: { status: 'already_reviewed', invitation } });
    expect(submitOutcome({ status: 'not_found' }, invitation)).toEqual({ state: { status: 'not_found' } });
    expect(submitOutcome({ status: 'rejected', message: 'Datos inválidos' }, invitation)).toEqual({ error: 'Datos inválidos' });
  });
});

describe('invitationState', () => {
  const invitation = { courseId: 'c1', courseTitle: 'Camisas', displayName: 'Ana P.', alreadyReviewed: false };

  it('opens the form, or says the link is used or unknown', () => {
    expect(invitationState(invitation)).toEqual({ status: 'form', invitation });
    expect(invitationState({ ...invitation, alreadyReviewed: true })).toEqual({ status: 'already_reviewed', invitation: { ...invitation, alreadyReviewed: true } });
    expect(invitationState(null)).toEqual({ status: 'not_found' });
  });
});
