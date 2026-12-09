export interface CourseReviewItem {
  id: string;
  rating: number;
  comment: string;
  displayName: string;
  avatarId: string;
  adminReply: string | null;
  createdAt: string;
}

export interface CourseReviewsData {
  summary: { average: number | null; count: number };
  items: CourseReviewItem[];
  total: number;
  /** More pages to ask for ("Ver más"). */
  hasMore: boolean;
}

export interface CourseReviewsProps {
  reviews: CourseReviewsData;
  /** Present while there are more reviews than the ones shown. */
  onLoadMore?: () => void;
  loadingMore?: boolean;
}
