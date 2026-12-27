import { useEffect, useState } from 'react';

type Connection = { ip: string; isp: string };

let lookup: Promise<Connection> | undefined;

async function fetchConnection(): Promise<Connection> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('https://check.ipv6-adresse.dk/ipv6/', { signal: controller.signal });
    const body = await response.text();
    // The endpoint answers with JSONP, updateIPData({...}); parse the payload instead of executing it.
    const result = JSON.parse(body.slice(body.indexOf('(') + 1, body.lastIndexOf(')')));
    if (!response.ok || typeof result.address !== 'string') return { ip: '', isp: '' };
    return { ip: result.address, isp: typeof result.isp_name === 'string' ? result.isp_name : '' };
  } catch {
    return { ip: '', isp: '' };
  } finally {
    window.clearTimeout(timeout);
  }
}

export default function useAddress() {
  const [connection, setConnection] = useState<Connection>();
  useEffect(() => {
    lookup ??= fetchConnection();
    lookup.then(setConnection);
  }, []);

  const ip = connection?.ip;
  return { ip, isp: connection?.isp, isIPv6: ip ? ip.includes(':') : undefined };
}
