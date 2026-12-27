import styles from './table.module.css';
import { Cable } from 'lucide-react';
import { type Provider } from '../../utils/providers';
import { labels, icons, technologyOrder, technologyStatus, statusIcons } from '../../utils/technologies';
import Badge from '../badge';
type TechnologyProps = { provider: Provider; selected: string; onSelect: (technology: string) => void };

export default function Technology({ provider, selected, onSelect }: TechnologyProps) {
  const sorted = [...(provider.technologies ?? [])].sort(
    (a, b) => technologyOrder.indexOf(a) - technologyOrder.indexOf(b),
  );
  return (
    <div className={styles.technologies}>
      {sorted.map((item) => {
        const status = provider.partial && !provider.remark ? technologyStatus(provider.name, item) : null;
        const label = labels[item] ?? item;
        const active = selected === item;
        const StatusIcon = status && statusIcons[status];
        return (
          <Badge
            key={item}
            icon={icons[item as keyof typeof icons] ?? Cable}
            pressed={active}
            title={active ? 'Vis alle teknologier' : `Vis kun ${label}`}
            onClick={() => onSelect(active ? 'all' : item)}
          >
            {label}
            {status && StatusIcon && (
              <StatusIcon className={styles[status]} size={12} role="img" aria-label={`IPv6: ${status}`} />
            )}
          </Badge>
        );
      })}
    </div>
  );
}
