import { ChevronDown } from 'lucide-react';
import AddressBits from './address-bits';
import styles from './address.module.css';
import ConnectionCheck from './connection-check';
import useAddress from '../hooks/use-address';

export default function Address() {
  const { status, ipv4, ipv6, isIPv6 } = useAddress();
  // IPv4 is only drawn once we know there is no IPv6 to show.
  const ip = ipv6?.ip ?? (status === 'ipv4' ? ipv4?.ip : undefined);
  return (
    <section className={styles.hero}>
      <div className={`wrap ${styles.intro}`}>
        <div>
          <h1>
            Vi er løbet tør for
            <br /> IPv4-adresser
          </h1>
          <p>
            Derfor er det på tide, at internetudbyderne giver deres kunder den nye version, IPv6. Nogle har allerede
            gjort det, andre er i gang, og så er der den klassiske ingen tidshorisont.
          </p>
          <ConnectionCheck />
          <a className={styles.findProvider} href="#udbydere">
            <ChevronDown size={18} aria-hidden="true" />
            Find en udbyder med IPv6
          </a>
        </div>
        <div className={styles.bits}>
          <AddressBits ip={ip} pending={status === 'pending'} />
          {isIPv6 === false
            ? 'IPv4 fylder 32 bit. De tomme pladser er det, IPv6 lægger til: op til'
            : 'IPv6 har 128 bit mod kun 32 i IPv4. Det giver plads til op til'}{' '}
          3,4 × 10³⁸ adresser, hvor IPv4 kun har 4,3 milliarder.
          <a href="https://da.wikipedia.org/wiki/IPv6">Læs mere på Wikipedia</a>
        </div>
      </div>
    </section>
  );
}
