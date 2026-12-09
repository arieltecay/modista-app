export interface ReviewPath {
  token: string;
  mode: 'review' | 'unsubscribe';
}

/** What the form holds before sending. */
export interface ReviewDraft {
  rating: number;
  comment: string;
  avatarId: string;
}

/** Course and name the link was issued for. */
export interface ReviewInvitationView {
  courseId: string;
  courseTitle: string;
  displayName: string;
  alreadyReviewed: boolean;
}

export type ReviewPageState =
  | { status: 'loading' }
  | { status: 'not_found' }
  | { status: 'error' }
  | { status: 'already_reviewed'; invitation: ReviewInvitationView }
  | { status: 'form'; invitation: ReviewInvitationView }
  | { status: 'saved'; invitation: ReviewInvitationView };

export type UnsubscribeState = 'confirm' | 'sending' | 'done' | 'not_found' | 'error';

/** Answer of the API to the review, as the page reads it. */
export type SubmitResult =
  | { status: 'saved' | 'already_reviewed' | 'not_found' }
  | { status: 'rejected'; message: string };

/** What the page sends to the API; `alt_ref` is the honeypot. */
export interface ReviewSubmission {
  rating: number;
  comment: string;
  avatarId: string;
  alt_ref: string;
}

export interface FlowProps {
  token: string;
}
