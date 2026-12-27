import useAddress from '../hooks/use-address';
import styles from './connection-check.module.css';

export default function ConnectionCheck({ compact = false }: { compact?: boolean }) {
  const { ip, isp, isIPv6 } = useAddress();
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
          {ip === undefined
            ? 'Tjekker din forbindelse…'
            : !ip
              ? 'Kunne ikke hente din adresse'
              : isIPv6
                ? 'Du har IPv6-understøttelse'
                : 'Du har desværre ikke IPv6'}
        </strong>
        <small>{ip}</small>
        {isp && <small>{isp}</small>}
      </div>
    </div>
  );
}
