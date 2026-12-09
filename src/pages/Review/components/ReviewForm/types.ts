export interface ReviewFormInvitation {
  courseTitle: string;
  displayName: string;
}

/** What the form sends; `alt_ref` is the honeypot. */
export interface ReviewFormInput {
  rating: number;
  comment: string;
  avatarId: string;
  alt_ref: string;
}

export interface ReviewFormProps {
  invitation: ReviewFormInvitation;
  /** Star clicked in the email, or 0. */
  initialRating: number;
  /** Resolves with an error message to show, or null once saved. */
  onSubmit: (input: ReviewFormInput) => Promise<string | null>;
}
