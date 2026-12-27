import useAddress from '../hooks/use-address';

export default function Logo() {
  const { isIPv6 } = useAddress();
  const src = isIPv6 === false ? '/logo-disabled.svg' : '/logo-enabled.svg';
  return <img src={src} alt="IPv6-adresse.dk" width="189" height="36" />;
}
