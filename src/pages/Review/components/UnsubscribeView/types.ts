export interface UnsubscribeViewProps {
  state: 'confirm' | 'sending' | 'done' | 'not_found' | 'error';
  onConfirm: () => void;
}
