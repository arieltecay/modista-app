/** What the review link shows before the form (`GET /api/reviews/token/:token`). */
export interface ReviewInvitation {
  courseId: string;
  courseTitle: string;
  /** Public name as the course page will show it: "Nombre + inicial". */
  displayName: string;
  alreadyReviewed: boolean;
}

/** What the person sends; `alt_ref` is the anti-bot honeypot and must stay empty. */
export interface ReviewInput {
  rating: number;
  comment: string;
  avatarId: string;
  alt_ref: string;
}

export type SubmitReviewResult =
  | { status: 'saved' }
  | { status: 'already_reviewed' }
  | { status: 'not_found' }
  | { status: 'rejected'; message: string };

/** An approved review as the course page shows it. */
export interface PublicReview {
  id: string;
  rating: number;
  comment: string;
  displayName: string;
  avatarId: string;
  adminReply: string | null;
  createdAt: string;
}

export interface CourseReviews {
  /** `average` has one decimal; null while there are no approved reviews. */
  summary: { average: number | null; count: number };
  items: PublicReview[];
  total: number;
}
