export interface StarPickerProps {
  /** 0 while nothing is chosen. */
  value: number;
  onChange: (rating: number) => void;
}
