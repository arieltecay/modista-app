export interface ReviewEntry {
  id: string;
  rating: number;
  comment: string;
  displayName: string;
  avatarId: string;
  adminReply: string | null;
  createdAt: string;
}

/** Reviews as the course page keeps them; `hasMore` drives the "Ver más" button. */
export interface LoadedCourseReviews {
  summary: { average: number | null; count: number };
  items: ReviewEntry[];
  total: number;
  hasMore: boolean;
}
