export interface AvatarPickerProps {
  /** '' while nothing is chosen. */
  value: string;
  onChange: (avatarId: string) => void;
}
