import { useEffect, useState } from 'react';
import useConsent from './use-consent';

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
  const consent = useConsent();
  useEffect(() => {
    if (consent !== 'granted') return;
    lookup ??= fetchAddress();
    lookup.then(setIp);
  }, [consent]);

  return { ip, isIPv6: ip ? ip.includes(':') : undefined, consent };
}
