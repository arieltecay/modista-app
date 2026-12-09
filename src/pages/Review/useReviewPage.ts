import { useCallback, useEffect, useState } from 'react';
import { getReviewInvitation, submitReview } from '../../services/reviews';
import type { ReviewFormInput } from './components/ReviewForm/types';
import type { ReviewPageState } from './types';
import { invitationState, submitOutcome } from './utils';

const SEND_FAILED = 'No pudimos enviar tu reseña. Probá de nuevo en unos minutos.';

/** Loads the link's invitation and sends the review. `reload` retries after a load error. */
export const useReviewPage = (token: string) => {
  const [state, setState] = useState<ReviewPageState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    getReviewInvitation(token)
      .then((invitation) => !cancelled && setState(invitationState(invitation)))
      .catch(() => !cancelled && setState({ status: 'error' }));
    return () => {
      cancelled = true;
    };
  }, [token, attempt]);

  const submit = useCallback(
    async (input: ReviewFormInput): Promise<string | null> => {
      if (state.status !== 'form') return null;
      try {
        const outcome = submitOutcome(await submitReview(token, input), state.invitation);
        if ('error' in outcome) return outcome.error;
        setState(outcome.state);
        return null;
      } catch {
        return SEND_FAILED;
      }
    },
    [state, token],
  );

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { state, submit, reload };
};
