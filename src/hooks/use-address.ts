import useSWRImmutable from 'swr/immutable';

export interface Lookup {
  ip: string;
  asn?: string;
  as_name?: string;
  country_code?: string;
}

export type Status = 'pending' | 'ipv6' | 'ipv4' | 'error';

// ipinfo Lite token. It is sent from the browser, so it is public by design.
const endpoint = (version: 'v4' | 'v6') => `https://${version}.api.ipinfo.io/lite/me?token=81da716be36dbf`;

async function fetchLookup(url: string): Promise<Lookup> {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Lookup failed with ${response.status}`);
  const result = await response.json();
  if (typeof result.ip !== 'string') throw new Error('Lookup returned no address');
  return result;
}

// A failed IPv6 lookup is an answer, not something to retry. SWR shares the result between the Astro islands.
const options = { shouldRetryOnError: false, dedupingInterval: 60_000 };

export default function useAddress() {
  const v4 = useSWRImmutable(endpoint('v4'), fetchLookup, options);
  const v6 = useSWRImmutable(endpoint('v6'), fetchLookup, options);

  const status: Status = v6.data ? 'ipv6' : !v6.error ? 'pending' : v4.data ? 'ipv4' : v4.error ? 'error' : 'pending';

  return {
    status,
    ipv4: v4.data,
    ipv6: v6.data,
    ipv4Pending: !v4.data && !v4.error,
    isIPv6: status === 'ipv6' ? true : status === 'ipv4' ? false : undefined,
  };
}
