import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './badge.module.css';

type Props = { icon: LucideIcon; tone?: 'neutral' | 'warning'; children: ReactNode };

export default function Badge({ icon: Icon, tone = 'neutral', children }: Props) {
  return <span className={`${styles.badge} ${styles[tone]}`}>
    <Icon size={13} aria-hidden="true" />{children}
  </span>;
}
