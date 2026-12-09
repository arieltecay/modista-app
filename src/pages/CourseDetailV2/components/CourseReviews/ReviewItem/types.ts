export interface ReviewItemProps {
  review: {
    rating: number;
    comment: string;
    displayName: string;
    avatarId: string;
    adminReply: string | null;
    createdAt: string;
  };
}
