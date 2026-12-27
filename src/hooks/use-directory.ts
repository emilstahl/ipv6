import { useMemo } from 'react';
import { providers, businessProviders, rank } from '../utils/providers';
import { parseAsBoolean, parseAsStringLiteral, useQueryState } from 'nuqs';
const sortKeys = ['name', 'status', 'date'] as const;
export type SortKey = (typeof sortKeys)[number];
export function useDirectoryFilters() {
  const [query, setQuery] = useQueryState('q', { defaultValue: '', clearOnDefault: true });
  const [status, setStatus] = useQueryState('ipv6', { defaultValue: 'all', clearOnDefault: true });
  const [technology, setTechnology] = useQueryState('tech', { defaultValue: 'all', clearOnDefault: true });
  const [businessOnly, setBusinessOnly] = useQueryState('business', parseAsBoolean.withDefault(false));
  return { query, setQuery, status, setStatus, technology, setTechnology, businessOnly, setBusinessOnly };
}
export type Filters = ReturnType<typeof useDirectoryFilters>;
export function useDirectoryResults({ query, status, technology, businessOnly }: Filters) {
  const [sort, setSort] = useQueryState('sort', parseAsStringLiteral(sortKeys).withDefault('name'));
  const [direction, setDirection] = useQueryState(
    'dir',
    parseAsStringLiteral(['asc', 'desc'] as const).withDefault('asc'),
  );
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
  const setSortKey = (key: SortKey) => {
    setDirection(sort === key && direction === 'asc' ? 'desc' : 'asc');
    setSort(key);
  };
  return { filtered, sort, direction, setSortKey };
}
