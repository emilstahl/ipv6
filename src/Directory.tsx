import { ArrowDown, ArrowUp, ArrowUpDown, ArrowUpRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { NuqsAdapter } from 'nuqs/adapters/react';
import './Directory.css';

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
  import.meta.glob<Provider>('../data/*.json', { eager: true, import: 'default' }),
).sort((a, b) => a.name.localeCompare(b.name, 'da'));
const technologies = [...new Set(providers.flatMap((provider) => provider.technologies ?? []))].sort((a, b) => a.localeCompare(b, 'da'));
const formatDate = (date?: string) => date ? new Intl.DateTimeFormat('da-DK', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00`)) : 'Ukendt';
const statusOf = (provider: Provider) => provider.ipv6 ? (provider.partial ? 'Delvis' : 'Ja') : 'Nej';

function DirectoryList() {
  const [query, setQuery] = useQueryState('q', { defaultValue: '', clearOnDefault: true });
  const [status, setStatus] = useQueryState('ipv6', { defaultValue: 'all', clearOnDefault: true });
  const [technology, setTechnology] = useQueryState('tech', { defaultValue: 'all', clearOnDefault: true });
  const [sort, setSort] = useQueryState('sort', parseAsStringLiteral(
    ['name', 'prefix', 'date'] as const
  ).withDefault('name'));
  const [direction, setDirection] = useQueryState('dir', parseAsStringLiteral(
    ['asc', 'desc'] as const
  ).withDefault('asc'));
  const [showAll, setShowAll] = useState(false);
  const normalizedQuery = query.trim().toLocaleLowerCase('da');
  const filtered = useMemo(() => providers.filter((provider) => {
    const searchText = [provider.name, provider.comment, provider.assignedprefix, ...(provider.technologies ?? []), ...(provider.sources ?? []).map((source) => source.name)].filter(Boolean).join(' ').toLocaleLowerCase('da');
    const matchesText = !normalizedQuery || searchText.includes(normalizedQuery);
    const matchesStatus = status === 'all' || (status === 'full' ? provider.ipv6 === true && !provider.partial : status === 'partial' ? provider.partial === true : provider.ipv6 !== true);
    return matchesText && matchesStatus && (technology === 'all' || provider.technologies?.includes(technology));
  }).sort((a, b) => {
    let compared = 0;
    if (sort === 'name') compared = a.name.localeCompare(b.name, 'da');
    if (sort === 'prefix') compared = (a.assignedprefix ?? '').localeCompare(b.assignedprefix ?? '', 'da');
    if (sort === 'date') compared = (a.sources?.[0]?.date ?? '').localeCompare(b.sources?.[0]?.date ?? '');
    return direction === 'asc' ? compared : -compared;
  }), [normalizedQuery, status, technology, sort, direction]);
  const visible = showAll ? filtered : filtered.slice(0, 12);
  const fullCount = providers.filter((provider) => provider.ipv6 === true && !provider.partial).length;
  const partialCount = providers.filter((provider) => provider.partial === true).length;
  const noneCount = providers.length - fullCount - partialCount;
  const setSortKey = (key: 'name' | 'prefix' | 'date') => {
    setDirection(sort === key && direction === 'asc' ? 'desc' : 'asc');
    setSort(key);
  };
  const sortMark = (key: 'name' | 'prefix' | 'date') => {
    const Icon = sort !== key ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown;
    return <Icon size={14} aria-hidden="true" />;
  };

  return <section className="directory" id="udbydere" aria-labelledby="directory-title">
    <h2 id="directory-title">Alle udbydere</h2>
    <div className="directory__filters">
      <label className="directory__search">
        <span>Søg</span>
        <input value={query} onChange={(event) => { setQuery(event.target.value || null); setShowAll(false); }} placeholder="Udbyder, kommentar eller kilde" />
      </label>
      <fieldset className="directory__status-filter">
        <legend>IPv6-understøttelse</legend>
        <div className="directory__segments">
          {[['all', 'Alle', providers.length], ['full', 'Fuld', fullCount], ['partial', 'Delvis', partialCount], ['none', 'Ingen', noneCount]].map(([key, label, count]) => <button key={key} type="button" className={status === key ? 'is-active' : ''} aria-pressed={status === key} onClick={() => { setStatus(key as string); setShowAll(false); }}><span>{label}</span><small>{count}</small></button>)}
        </div>
      </fieldset>
      <label className="directory__technology">
        <span>Teknologi</span>
        <select value={technology} onChange={(event) => { setTechnology(event.target.value); setShowAll(false); }}>
          <option value="all">Alle teknologier</option>
          {technologies.map((item) => <option value={item} key={item}>{item[0].toLocaleUpperCase('da') + item.slice(1)}</option>)}
        </select>
      </label>
    </div>
    <p className="directory__result-count">Viser {visible.length} af {filtered.length} udbydere</p>

    <div className="directory__table-wrap">
      <table className="directory__table">
        <thead><tr>
          <th><button onClick={() => setSortKey('name')}>Udbyder {sortMark('name')}</button></th>
          <th>IPv6</th>
          <th><button onClick={() => setSortKey('prefix')}>Præfiks {sortMark('prefix')}</button></th>
          <th>Teknologi</th>
          <th>Kommentar og kilde</th>
          <th><button onClick={() => setSortKey('date')}>Senest oplyst {sortMark('date')}</button></th>
        </tr></thead>
        <tbody>{visible.map((provider) => {
          const source = provider.sources?.[0];
          return <tr key={provider.name}>
            <th scope="row"><span className="directory__provider-name">{provider.name}</span></th>
            <td><span className={`directory__status directory__status--${statusOf(provider).toLocaleLowerCase('da')}`}><i />{statusOf(provider)}</span></td>
            <td className="directory__soft">{provider.assignedprefix || 'Ukendt'}</td>
            <td>{(provider.technologies ?? []).map((item) => item[0].toLocaleUpperCase('da') + item.slice(1)).join(', ') || 'Ukendt'}</td>
            <td className="directory__comment"><span>{provider.comment || 'Ingen kommentar.'}</span>{source && <span className="directory__source">{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.name || 'Kilde'} <ArrowUpRight size={14} aria-hidden="true" /></a> : source.name}{source.date && ` · ${formatDate(source.date)}`}</span>}</td>
            <td className="directory__date">{formatDate(source?.date)}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <div className="directory__mobile-list">{visible.map((provider) => {
      const source = provider.sources?.[0];
      return <article className="directory__mobile-card" key={provider.name}>
        <div className="directory__mobile-card-head"><h3>{provider.name}</h3><span className={`directory__status directory__status--${statusOf(provider).toLocaleLowerCase('da')}`}><i />{statusOf(provider)}</span></div>
        <dl><div><dt>Præfiks</dt><dd>{provider.assignedprefix || 'Ukendt'}</dd></div><div><dt>Teknologi</dt><dd>{(provider.technologies ?? []).map((item) => item[0].toLocaleUpperCase('da') + item.slice(1)).join(', ') || 'Ukendt'}</dd></div></dl>
        <p>{provider.comment || 'Ingen kommentar.'}</p>
        {source && <div className="directory__source">{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.name || 'Kilde'} <ArrowUpRight size={14} aria-hidden="true" /></a> : source.name}{source.date && ` · ${formatDate(source.date)}`}</div>}
      </article>;
    })}</div>
    {filtered.length > 12 && <button className="directory__more" onClick={() => setShowAll(!showAll)}>{showAll ? 'Vis færre udbydere' : 'Vis alle udbydere'}</button>}
  </section>;
}

export default function Directory() {
  return <NuqsAdapter><DirectoryList /></NuqsAdapter>;
}
