import styles from './filters.module.css';
import { BriefcaseBusiness, X } from 'lucide-react';
import { statusOptions, technologies } from '../../utils/providers';
import { labels } from '../../utils/technologies';
import type { Filters } from '../../hooks/use-directory';
import Badge from '../badge';
export default function DirectoryFilters({ filters, count }: { filters: Filters; count: number }) {
  const { query, setQuery, status, setStatus, technology, setTechnology, businessOnly, setBusinessOnly } = filters;
  return (
    <>
      <div className={styles.filters}>
        <label className={styles.search}>
          <span>Søg</span>
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value || null);
            }}
            placeholder="Udbyder, kommentar eller kilde"
          />
        </label>
        <fieldset className={styles['status-filter']}>
          <legend>IPv6-understøttelse</legend>
          <div className={styles.segments}>
            {statusOptions.map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                className={status === key ? styles['is-active'] : ''}
                aria-pressed={status === key}
                onClick={() => {
                  setStatus(key);
                }}
              >
                <span>{label}</span>
                <small>{count}</small>
              </button>
            ))}
          </div>
        </fieldset>
        <label className={styles.technology}>
          <span>Teknologi</span>
          <select
            value={technology}
            onChange={(event) => {
              setTechnology(event.target.value);
            }}
          >
            <option value="all">Alle teknologier</option>
            {technologies.map((item) => (
              <option value={item} key={item}>
                {labels[item] ?? item}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className={styles['result-count']}>
        {count} {count === 1 ? 'udbyder' : 'udbydere'}
        {businessOnly && (
          <>
            {' '}
            <Badge icon={BriefcaseBusiness} pressed title="Vis alle udbydere" onClick={() => setBusinessOnly(false)}>
              Kun erhverv <X size={12} aria-hidden="true" />
            </Badge>
          </>
        )}
      </p>
    </>
  );
}
