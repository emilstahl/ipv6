import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './badge.module.css';

type Props = {
  icon: LucideIcon;
  tone?: 'neutral' | 'warning';
  title?: string;
  // Passing onClick turns the badge into a toggle button.
  onClick?: () => void;
  pressed?: boolean;
  children: ReactNode;
};

export default function Badge({ icon: Icon, tone = 'neutral', title, onClick, pressed, children }: Props) {
  const className = `${styles.badge} ${styles[tone]}`;
  const content = (
    <>
      <Icon size={12} aria-hidden="true" />
      {children}
    </>
  );
  if (!onClick)
    return (
      <span className={className} title={title}>
        {content}
      </span>
    );

  return (
    <button
      type="button"
      className={className}
      title={title}
      aria-pressed={pressed}
      onClick={(event) => {
        // Keep the click from also expanding the surrounding table row.
        event.stopPropagation();
        onClick();
      }}
    >
      {content}
    </button>
  );
}
