export interface CarouselControlsProps {
  total: number;
  current: number;
  paused: boolean;
  showPause: boolean;
  onSelect: (index: number) => void;
  onTogglePause: () => void;
}
