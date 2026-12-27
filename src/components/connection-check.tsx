import useAddress from '../hooks/use-address';
import { setConsent } from '../hooks/use-consent';
import styles from './connection-check.module.css';

export default function ConnectionCheck({ compact = false }: { compact?: boolean }) {
  const { ip, isIPv6, consent } = useAddress();
  return (
    <div className={compact ? `${styles.check} ${styles.compact}` : styles.check} role="status">
      {ip && (
        <span className={styles['check-icon']} aria-hidden="true">
          <img src={isIPv6 ? '/ipv6.svg' : '/ipv4.svg'} alt="" />
          <img src={isIPv6 ? '/tick.svg' : '/cross.svg'} alt="" />
        </span>
      )}
      <div>
        <strong>
          {consent === 'denied'
            ? 'Din forbindelse er ikke tjekket'
            : consent === 'ask'
              ? 'Afventer dit samtykke'
              : ip === undefined
                ? 'Tjekker din forbindelse…'
                : !ip
                  ? 'Kunne ikke hente din adresse'
                  : isIPv6
                    ? 'Du har IPv6-understøttelse'
                    : 'Du har desværre ikke IPv6'}
        </strong>
        <small title={ip}>{ip}</small>
        {consent === 'denied' && (
          <button type="button" className={styles.allow} onClick={() => setConsent('granted')}>
            Tjek den nu via ipify
          </button>
        )}
      </div>
    </div>
  );
}
