import { useEffect, useState } from 'react';

let lookup: Promise<string> | undefined;

async function fetchAddress() {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('https://api64.ipify.org?format=json', { signal: controller.signal });
    const result = await response.json();
    return response.ok && typeof result.ip === 'string' ? result.ip : '';
  } catch {
    return '';
  } finally {
    window.clearTimeout(timeout);
  }
}

export default function useAddress() {
  const [ip, setIp] = useState<string>();
  useEffect(() => {
    lookup ??= fetchAddress();
    lookup.then(setIp);
  }, []);

  return { ip, isIPv6: ip ? ip.includes(':') : undefined };
}
