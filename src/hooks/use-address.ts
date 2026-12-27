import useSWRImmutable from 'swr/immutable';
import useConsent from './use-consent';

export interface Lookup {
  ip: string;
  asn?: string;
  as_name?: string;
  country_code?: string;
}

export type Status = 'pending' | 'ipv6' | 'ipv4' | 'error' | 'ask' | 'denied';

type Version = 'v4' | 'v6';

// ipinfo Lite token. It is sent from the browser, so it is public by design.
const endpoint = (version: Version) => `https://${version}.api.ipinfo.io/lite/me?token=81da716be36dbf`;

const cacheKey = (version: Version) => `address-lookup:${version}`;

// Storage can be blocked by the browser, in which case every page simply looks the address up again.
function readCache(version: Version): Lookup | null | undefined {
  try {
    const value = sessionStorage.getItem(cacheKey(version));
    return value === null ? undefined : JSON.parse(value);
  } catch {
    return undefined;
  }
}

function writeCache(version: Version, value: Lookup | null) {
  try {
    sessionStorage.setItem(cacheKey(version), JSON.stringify(value));
  } catch {
    // Not cached.
  }
}

function clearCache() {
  try {
    sessionStorage.removeItem(cacheKey('v4'));
    sessionStorage.removeItem(cacheKey('v6'));
  } catch {
    // Nothing was cached.
  }
}

// Reloading the page asks for a fresh answer. Following links within the tab reuses the cached one.
if (typeof window !== 'undefined') {
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (navigation?.type === 'reload') clearCache();
}

// Resolves to null when there is no address of that version.
async function fetchLookup([version, other]: [Version, Version]): Promise<Lookup | null> {
  const cached = readCache(version);
  // A cached failure only counts if the other version succeeded, so an outage is not remembered.
  if (cached || (cached === null && readCache(other))) return cached;
  let result: Lookup | null = null;
  try {
    const response = await fetch(endpoint(version), { signal: AbortSignal.timeout(8000) });
    const body = response.ok ? await response.json() : undefined;
    if (typeof body?.ip === 'string') result = body;
  } catch {
    // Unreachable over this version.
  }
  writeCache(version, result);
  return result;
}

// SWR shares the result between the Astro islands.
const options = { dedupingInterval: 60_000 };

export default function useAddress() {
  const consent = useConsent();
  // Nothing is looked up until the visitor has been asked, if their browser wants that.
  const granted = consent === 'granted';
  const v4 = useSWRImmutable<Lookup | null>(granted ? ['v4', 'v6'] : null, fetchLookup, options);
  const v6 = useSWRImmutable<Lookup | null>(granted ? ['v6', 'v4'] : null, fetchLookup, options);

  const status: Status =
    consent === 'ask' || consent === 'denied'
      ? consent
      : v6.data
        ? 'ipv6'
        : v6.data === undefined || v4.data === undefined
          ? 'pending'
          : v4.data
            ? 'ipv4'
            : 'error';

  function refresh() {
    clearCache();
    // Drop the old answers first, so the pending state shows while looking up again.
    v4.mutate(undefined, { revalidate: true });
    v6.mutate(undefined, { revalidate: true });
  }

  return {
    status,
    ipv4: v4.data ?? undefined,
    ipv6: v6.data ?? undefined,
    ipv4Pending: v4.data === undefined,
    isIPv6: status === 'ipv6' ? true : status === 'ipv4' ? false : undefined,
    refresh,
  };
}
