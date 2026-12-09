import { useEffect } from 'react';
import { hidePageFromCrawlersAndReferrers } from '../../utils/privateDocumentMeta';
import { ReviewShell } from './components/ReviewShell';
import { ReviewView } from './components/ReviewView';
import { UnsubscribeView } from './components/UnsubscribeView';
import { useReviewPage } from './useReviewPage';
import { useUnsubscribe } from './useUnsubscribe';
import type { FlowProps } from './types';
import { parseReviewPath, ratingFromQuery } from './utils';

const ReviewFlow = ({ token }: FlowProps) => {
  const { state, submit, reload } = useReviewPage(token);
  return <ReviewView state={state} initialRating={ratingFromQuery(window.location.search)} onSubmit={submit} onRetry={reload} />;
};

const UnsubscribeFlow = ({ token }: FlowProps) => {
  const { state, confirm } = useUnsubscribe(token);
  return <UnsubscribeView state={state} onConfirm={confirm} />;
};

/**
 * `/resena/:token` and `/resena/:token/baja`. Mounted alone from `main.jsx` (without `App`), like the invoice:
 * the token in the url is the key, so GTM, Pixel, Clarity and the visit tracker must never see it.
 */
const ReviewPage = () => {
  const { token, mode } = parseReviewPath(window.location.pathname);

  useEffect(() => {
    hidePageFromCrawlersAndReferrers();
    document.title = mode === 'unsubscribe' ? 'Pedidos de reseña · Modista App' : 'Tu reseña · Modista App';
  }, [mode]);

  return <ReviewShell>{mode === 'unsubscribe' ? <UnsubscribeFlow token={token} /> : <ReviewFlow token={token} />}</ReviewShell>;
};

export default ReviewPage;
