import styles from './directory.module.css';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  BriefcaseBusiness,
  Cable,
  Check,
  ChevronDown,
  CircleDot,
  CircleQuestionMark,
  Clock,
  Info,
  Phone,
  RadioTower,
  Satellite,
  Smartphone,
  X,
} from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { parseAsBoolean, parseAsStringLiteral, useQueryState } from 'nuqs';
import { NuqsAdapter } from 'nuqs/adapters/react';
import { logoFor } from './logos';
import Badge from './badge';

type Source = { date?: string; name?: string; url?: string };
type Provider = {
  name: string;
  url?: string;
  ipv6?: boolean;
  partial?: boolean;
  assignedprefix?: string;
  comment?: string;
  technologies?: string[];
  sources?: Source[];
};

const providers = Object.values(
  import.meta.glob<Provider>('../../data/*.json', { eager: true, import: 'default' }),
).sort((a, b) => a.name.localeCompare(b.name, 'da'));
const technologies = [...new Set(providers.flatMap((provider) => provider.technologies ?? []))].sort((a, b) =>
  a.localeCompare(b, 'da'),
);
const formatDate = (date?: string) =>
  date
    ? new Intl.DateTimeFormat('da-DK', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(`${date}T12:00:00`),
      )
    : 'Ukendt';
const statusOf = (provider: Provider) => (provider.ipv6 ? (provider.partial ? 'Delvis' : 'Ja') : 'Nej');

const rank = (provider: Provider) => (provider.partial ? 1 : provider.ipv6 ? 0 : 2);
const labels: Record<string, string> = {
  fiber: 'Fiber',
  coax: 'Coax',
  mobile: 'Mobil',
  xdsl: 'xDSL',
  fwa: 'Fast trådløs',
  satellite: 'Satellit',
};
const icons = {
  fiber: Cable,
  coax: CircleDot,
  mobile: Smartphone,
  xdsl: Phone,
  fwa: RadioTower,
  satellite: Satellite,
};
// Caveats to a provider's partial support.
const notes: Record<string, string> = {
  DanskNet: 'Kun erhverv',
  EWII: 'Nye kunder',
  Fiberby: 'På forespørgsel',
  'K-Net': 'Under test',
  Sentia: 'Udvalgte pakker',
};
// Badges are listed in this order for every provider.
const technologyOrder = Object.keys(labels);
const statusIcons = { ja: Check, nej: X, ukendt: CircleQuestionMark };
const businessProviders = [
  'Dstny (tidl. ipvision)',
  'Flexfone',
  'GlobalConnect',
  'ipnordic',
  'Sentia',
  'TD-K',
  'TDC Erhverv',
];

type TechnologyProps = { provider: Provider; selected: string; onSelect: (technology: string) => void };

function Technology({ provider, selected, onSelect }: TechnologyProps) {
  const sorted = [...(provider.technologies ?? [])].sort(
    (a, b) => technologyOrder.indexOf(a) - technologyOrder.indexOf(b),
  );
  return (
    <div className={styles.technologies}>
      {sorted.map((item) => {
        const status = provider.partial && !notes[provider.name] ? technologyStatus(provider.name, item) : null;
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

function technologyStatus(name: string, item: string): keyof typeof statusIcons {
  if (name === 'YouSee') return item === 'mobile' ? 'ja' : item === 'coax' ? 'nej' : 'ukendt';
  if (item === 'fiber') return 'ja';
  if (item === 'coax' || item === 'xdsl') return 'nej';
  return 'ukendt';
}

function statusClass(provider: Provider) {
  const modifier = styles['directory__status--' + statusOf(provider).toLocaleLowerCase('da')];
  return [styles.directory__status, modifier].filter(Boolean).join(' ');
}

function DirectoryList() {
  const [query, setQuery] = useQueryState('q', { defaultValue: '', clearOnDefault: true });
  const [status, setStatus] = useQueryState('ipv6', { defaultValue: 'all', clearOnDefault: true });
  const [technology, setTechnology] = useQueryState('tech', { defaultValue: 'all', clearOnDefault: true });
  const [businessOnly, setBusinessOnly] = useQueryState('erhverv', parseAsBoolean.withDefault(false));
  const [sort, setSort] = useQueryState(
    'sort',
    parseAsStringLiteral(['name', 'status', 'date'] as const).withDefault('name'),
  );
  const [direction, setDirection] = useQueryState(
    'dir',
    parseAsStringLiteral(['asc', 'desc'] as const).withDefault('asc'),
  );
  const [expanded, setExpanded] = useState<Provider | null>(null);
  const normalizedQuery = query.trim().toLocaleLowerCase('da');
  const filtered = useMemo(
    () =>
      providers
        .filter((provider) => {
          const searchText = [
            provider.name,
            provider.comment,
            provider.assignedprefix,
            ...(provider.technologies ?? []),
            ...(provider.sources ?? []).map((source) => source.name),
          ]
            .filter(Boolean)
            .join(' ')
            .toLocaleLowerCase('da');
          const matchesText = !normalizedQuery || searchText.includes(normalizedQuery);
          const matchesStatus =
            status === 'all' ||
            (status === 'full'
              ? provider.ipv6 === true && !provider.partial
              : status === 'partial'
                ? provider.partial === true
                : provider.ipv6 !== true);
          return (
            matchesText &&
            matchesStatus &&
            (!businessOnly || businessProviders.includes(provider.name)) &&
            (technology === 'all' || provider.technologies?.includes(technology))
          );
        })
        .sort((a, b) => {
          let compared = 0;
          if (sort === 'name') compared = a.name.localeCompare(b.name, 'da');
          if (sort === 'status') compared = rank(a) - rank(b);
          if (sort === 'date') compared = (a.sources?.[0]?.date ?? '').localeCompare(b.sources?.[0]?.date ?? '');
          return direction === 'asc' ? compared : -compared;
        }),
    [normalizedQuery, status, technology, businessOnly, sort, direction],
  );

  const fullCount = providers.filter((provider) => provider.ipv6 === true && !provider.partial).length;
  const partialCount = providers.filter((provider) => provider.partial === true).length;
  const noneCount = providers.length - fullCount - partialCount;
  const setSortKey = (key: 'name' | 'status' | 'date') => {
    setDirection(sort === key && direction === 'asc' ? 'desc' : 'asc');
    setSort(key);
  };
  const sortMark = (key: 'name' | 'status' | 'date') => {
    const Icon = sort !== key ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown;
    return <Icon size={14} aria-hidden="true" />;
  };

  return (
    <section className={styles.directory} id="udbydere" aria-labelledby="directory-title">
      <h2 id="directory-title">Alle udbydere</h2>
      <div className={styles.directory__filters}>
        <label className={styles.directory__search}>
          <span>Søg</span>
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value || null);
            }}
            placeholder="Udbyder, kommentar eller kilde"
          />
        </label>
        <fieldset className={styles['directory__status-filter']}>
          <legend>IPv6-understøttelse</legend>
          <div className={styles.directory__segments}>
            {[
              ['all', 'Alle', providers.length],
              ['full', 'Fuld', fullCount],
              ['partial', 'Delvis', partialCount],
              ['none', 'Ingen', noneCount],
            ].map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                className={status === key ? styles['is-active'] : ''}
                aria-pressed={status === key}
                onClick={() => {
                  setStatus(key as string);
                }}
              >
                <span>{label}</span>
                <small>{count}</small>
              </button>
            ))}
          </div>
        </fieldset>
        <label className={styles.directory__technology}>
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
      <p className={styles['directory__result-count']}>
        {filtered.length} {filtered.length === 1 ? 'udbyder' : 'udbydere'}
        {businessOnly && (
          <>
            {' '}
            <Badge icon={BriefcaseBusiness} pressed title="Vis alle udbydere" onClick={() => setBusinessOnly(false)}>
              Kun erhverv <X size={12} aria-hidden="true" />
            </Badge>
          </>
        )}
      </p>

      <div className={styles['directory__table-wrap']}>
        <table className={styles.directory__table}>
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
            {filtered.map((provider) => {
              const date = provider.sources?.[0]?.date;
              const age = date ? new Date().getFullYear() - Number(date.slice(0, 4)) : 0;
              const open = expanded === provider;
              const logo = provider.url && logoFor(provider.url);
              const business = businessProviders.includes(provider.name);
              const note = notes[provider.name];
              return (
                <Fragment key={provider.name}>
                  <tr className={open ? styles.open : styles.row} onClick={() => setExpanded(open ? null : provider)}>
                    <th scope="row">
                      <div className={styles.provider}>
                        <button className={styles.name} aria-expanded={open}>
                          {logo ? (
                            <img src={logo} alt="" width="22" height="22" />
                          ) : (
                            <span className={styles.avatar} aria-hidden="true">
                              {provider.name.charAt(0)}
                            </span>
                          )}
                          {provider.name}
                          <ChevronDown size={18} aria-hidden="true" />
                        </button>
                        {business && (
                          <Badge
                            icon={BriefcaseBusiness}
                            pressed={businessOnly}
                            title={businessOnly ? 'Vis alle udbydere' : 'Vis kun erhverv'}
                            onClick={() => setBusinessOnly(!businessOnly)}
                          >
                            Erhverv
                          </Badge>
                        )}
                      </div>
                    </th>
                    <td>
                      <span className={statusClass(provider)} title={note}>
                        <i />
                        {statusOf(provider)}
                        {note && <Info size={14} role="img" aria-label={note} />}
                      </span>
                    </td>
                    <td>
                      <Technology provider={provider} selected={technology} onSelect={setTechnology} />
                    </td>
                    <td className={styles.comment}>{!open && provider.comment}</td>
                    <td>
                      {date
                        ? new Date(date).toLocaleDateString('da-DK', { month: 'short', year: 'numeric' })
                        : 'Ukendt'}
                      {age >= 5 && (
                        <>
                          {' '}
                          <Badge icon={Clock} tone="warning" title={`Kilden er ${age} år gammel`}>
                            {age} år
                          </Badge>
                        </>
                      )}
                    </td>
                  </tr>
                  {open && (
                    <tr>
                      <td colSpan={5}>
                        <div className={styles.details}>
                          <div>
                            {note && (
                              <>
                                <b>Bemærk</b>
                                <p>{note}</p>
                              </>
                            )}
                            <b>Kommentar</b>
                            <p>{provider.comment || 'Ingen kommentar.'}</p>
                          </div>
                          <div>
                            <b>Præfiks</b>
                            {provider.assignedprefix || 'Ukendt'}
                            <b>Kilder</b>
                            {provider.sources?.map((source, index) => {
                              const title = source.name === 'ISP' ? 'Udbyderens website' : source.name || 'Kilde';
                              return (
                                <div key={index}>
                                  {source.url ? (
                                    <a href={source.url} target="_blank" rel="noreferrer">
                                      <ArrowUpRight size={14} /> {title}
                                    </a>
                                  ) : (
                                    title
                                  )}
                                  {source.url && <small>{new URL(source.url).hostname.replace(/^www[.]/, '')}</small>}
                                  <small>{formatDate(source.date)}</small>
                                </div>
                              );
                            })}
                            {provider.url && <a href={provider.url}>Se siden om udbyderen</a>}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Directory() {
  return (
    <NuqsAdapter>
      <DirectoryList />
    </NuqsAdapter>
  );
}
