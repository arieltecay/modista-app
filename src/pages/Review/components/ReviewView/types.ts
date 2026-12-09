/** Same shape as the form's input; declared here so this view owns its props. */
interface Submission {
  rating: number;
  comment: string;
  avatarId: string;
  alt_ref: string;
}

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
  onSubmit: (input: Submission) => Promise<string | null>;
  onRetry: () => void;
}
