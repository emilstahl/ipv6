import { useEffect } from 'react';
import useAddress from '../hooks/use-address';

export default function Logo() {
  const { isIPv6 } = useAddress();
  const variant = isIPv6 === false ? 'disabled' : 'enabled';

  useEffect(() => {
    document.querySelector('link[rel="icon"]')?.setAttribute('href', `/icon-mark-${variant}.svg`);
  }, [variant]);

  return <img src={`/logo-${variant}.svg`} alt="IPv6-adresse.dk" width="189" height="36" />;
}
