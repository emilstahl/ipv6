import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './badge.module.css';

type Props = { icon: LucideIcon; tone?: 'neutral' | 'warning'; title?: string; children: ReactNode };

export default function Badge({ icon: Icon, tone = 'neutral', title, children }: Props) {
  return <span className={`${styles.badge} ${styles[tone]}`} title={title}>
    <Icon size={12} aria-hidden="true" />{children}
  </span>;
}
