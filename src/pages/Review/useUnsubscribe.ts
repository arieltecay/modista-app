import { useCallback, useState } from 'react';
import { unsubscribeFromReviews } from '../../services/reviews';
import type { UnsubscribeState } from './types';

/** The unsubscribe happens only on the button, never on load (mail scanners open every link). */
export const useUnsubscribe = (token: string) => {
  const [state, setState] = useState<UnsubscribeState>('confirm');

  const confirm = useCallback(async () => {
    setState('sending');
    try {
      setState((await unsubscribeFromReviews(token)) ? 'done' : 'not_found');
    } catch {
      setState('error');
    }
  }, [token]);

  return { state, confirm };
};
