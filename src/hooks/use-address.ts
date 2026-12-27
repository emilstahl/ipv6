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

// Resolves to null when there is no address of that version, and rejects when IPInfo answers with something else
// than an address, such as a rate limit. That says nothing about the connection, so it is never cached.
async function fetchLookup([version, other]: [Version, Version]): Promise<Lookup | null> {
  const cached = readCache(version);
  // A cached failure only counts if the other version succeeded, so an outage is not remembered.
  if (cached || (cached === null && readCache(other))) return cached;
  let response: Response;
  try {
    response = await fetch(endpoint(version), { signal: AbortSignal.timeout(8000) });
  } catch (error) {
    // Unreachable over this version. A timeout may be temporary, so only a refused connection is cached.
    if (!(error instanceof DOMException && error.name === 'TimeoutError')) writeCache(version, null);
    return null;
  }
  if (!response.ok) throw new Error(`IPInfo answered ${response.status}`);
  const body = await response.json();
  if (typeof body?.ip !== 'string') throw new Error('IPInfo answered without an address');
  writeCache(version, body);
  return body;
}

// SWR shares the result between the Astro islands.
// No automatic retries, which would only add to a rate limit. The visitor can try again with the button.
const options = { dedupingInterval: 60_000, shouldRetryOnError: false };

export default function useAddress() {
  const consent = useConsent();
  // Nothing is looked up until the visitor has been asked, if their browser wants that.
  const granted = consent === 'granted';
  const v4 = useSWRImmutable<Lookup | null>(granted ? ['v4', 'v6'] : null, fetchLookup, options);
  const v6 = useSWRImmutable<Lookup | null>(granted ? ['v6', 'v4'] : null, fetchLookup, options);

  // An earlier error stays around while looking up again, so it only counts once the lookup has settled.
  const failed = (lookup: typeof v4) => lookup.data === undefined && !lookup.isValidating && !!lookup.error;
  const pending = (lookup: typeof v4) => lookup.data === undefined && !failed(lookup);

  const status: Status =
    consent === 'ask' || consent === 'denied'
      ? consent
      : v6.data
        ? 'ipv6'
        : failed(v6)
          ? 'error'
          : pending(v6) || pending(v4)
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
    ipv4Pending: pending(v4),
    ipv4Failed: failed(v4),
    isIPv6: status === 'ipv6' ? true : status === 'ipv4' ? false : undefined,
    refresh,
  };
}
