import styles from './table.module.css';
import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { useState } from 'react';
import type { Provider } from '../../utils/providers';
import type { useDirectoryResults, Filters, SortKey } from '../../hooks/use-directory';
import ProviderRow from './provider-row';
type TableProps = { filters: Filters; results: ReturnType<typeof useDirectoryResults> };
export default function DirectoryTable({ filters, results }: TableProps) {
  const { filtered, sort, direction, setSortKey } = results;
  const [expanded, setExpanded] = useState<Provider | null>(null);
  const sortMark = (key: SortKey) => {
    const Icon = sort !== key ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown;
    return <Icon size={14} aria-hidden="true" />;
  };
  return (
    <div className={styles['table-wrap']}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>
              <button onClick={() => setSortKey('name')}>Udbyder {sortMark('name')}</button>
            </th>
            <th>
              <button onClick={() => setSortKey('status')}>IPv6 {sortMark('status')}</button>
            </th>
            <th>Teknologi</th>
            <th>Kommentar</th>
            <th>
              <button onClick={() => setSortKey('date')}>Senest oplyst {sortMark('date')}</button>
            </th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((provider) => (
            <ProviderRow
              key={provider.name}
              provider={provider}
              filters={filters}
              open={expanded === provider}
              onToggle={() => setExpanded(expanded === provider ? null : provider)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
