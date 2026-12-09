export interface PageMessageProps {
  title: string;
  text: string;
  action?: { label: string; onClick: () => void };
  link?: { label: string; href: string };
}
