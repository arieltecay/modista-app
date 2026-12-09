import type { ReviewFormInput } from '../ReviewForm/types';

interface Invitation {
  courseId: string;
  courseTitle: string;
  displayName: string;
}

export interface ReviewViewProps {
  state:
    | { status: 'loading' | 'not_found' | 'error' }
    | { status: 'form' | 'saved' | 'already_reviewed'; invitation: Invitation };
  initialRating: number;
  onSubmit: (input: ReviewFormInput) => Promise<string | null>;
  onRetry: () => void;
}
