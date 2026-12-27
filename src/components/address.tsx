import { ChevronDown } from 'lucide-react';
import AddressBits from './address-bits';
import styles from './address.module.css';
import useAddress from '../hooks/use-address';

export default function Address() {
  const { ip, isIPv6 } = useAddress();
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
          <div className={styles.check} role="status">
            {ip && (
              <span className={styles['check-icon']} aria-hidden="true">
                <img src={isIPv6 ? '/ipv6.svg' : '/ipv4.svg'} alt="" />
                <img src={isIPv6 ? '/tick.svg' : '/cross.svg'} alt="" />
              </span>
            )}
            <div>
              <strong>
                {ip === undefined
                  ? 'Tjekker din forbindelse…'
                  : !ip
                    ? 'Kunne ikke hente din adresse'
                    : isIPv6
                      ? 'Du har IPv6-understøttelse'
                      : 'Du har desværre ikke IPv6'}
              </strong>
              <small title={ip}>{ip}</small>
            </div>
          </div>
          <a className={styles.findProvider} href="#udbydere">
            <ChevronDown size={18} aria-hidden="true" />
            Find en udbyder med IPv6
          </a>
        </div>
        <div className={styles.bits}>
          <AddressBits ip={ip} />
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
