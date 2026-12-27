import { RotateCw } from 'lucide-react';
import { Fragment } from 'react';
import useAddress, { type Lookup, type Status } from '../hooks/use-address';
import styles from './connection-check.module.css';

const titles: Record<Exclude<Status, 'pending'>, string> = {
  ipv6: 'Du har IPv6-understøttelse',
  ipv4: 'Du har desværre ikke IPv6',
  error: 'Kunne ikke hente din adresse',
};

function network({ as_name, asn, country_code }: Lookup) {
  const country = country_code && new Intl.DisplayNames('da', { type: 'region' }).of(country_code);
  return [as_name, asn, country].filter(Boolean).join(' · ');
}

export default function ConnectionCheck({ compact = false }: { compact?: boolean }) {
  const { status, ipv4, ipv6, ipv4Pending, refresh } = useAddress();
  const pending = status === 'pending';
  const main = ipv6 ?? ipv4;
  const busy = pending || ipv4Pending;
  return (
    <div className={compact ? `${styles.check} ${styles.compact}` : styles.check}>
      {pending ? (
        <span className={`skeleton ${styles.icon}`} aria-hidden="true" />
      ) : (
        status !== 'error' && (
          <span className={styles.icon} aria-hidden="true">
            <img src={`/${status}.svg`} alt="" />
            <img src={status === 'ipv6' ? '/tick.svg' : '/cross.svg'} alt="" />
          </span>
        )
      )}
      <div className={styles.body} role="status">
        {pending ? (
          <>
            <span className={styles.hidden}>Tjekker din forbindelse…</span>
            <span className={styles.title} aria-hidden="true">
              <span className="skeleton" style={{ width: '13em' }} />
            </span>
            <span className={styles.ipv6} aria-hidden="true">
              <span className="skeleton" style={{ width: '100%' }} />
            </span>
          </>
        ) : (
          <>
            <strong className={styles.title}>{titles[status]}</strong>
            {ipv6 && (
              <code className={styles.ipv6}>
                {/* Break long addresses between groups, never inside one. */}
                {ipv6.ip.split(':').map((group, i) => (
                  <Fragment key={i}>
                    {i > 0 && ':'}
                    <wbr />
                    {group}
                  </Fragment>
                ))}
              </code>
            )}
          </>
        )}
        {status !== 'error' && (
          <small>
            IPv4{' '}
            {ipv4Pending ? (
              <span className="skeleton" style={{ width: '9em' }} aria-hidden="true" />
            ) : (
              <code>{ipv4?.ip ?? 'ingen adresse'}</code>
            )}
            {ipv6 && ipv4 && ipv4.asn !== ipv6.asn && ` (${ipv4.as_name})`}
          </small>
        )}
        {status !== 'error' && (
          <small>{pending || !main ? <span className="skeleton" style={{ width: '16em' }} /> : network(main)}</small>
        )}
      </div>
      {/* aria-disabled rather than disabled, so the button keeps focus while looking up. */}
      <button
        type="button"
        className={styles.refresh}
        onClick={busy ? undefined : refresh}
        aria-disabled={busy}
        aria-label="Tjek forbindelsen igen"
        title="Tjek igen"
      >
        <RotateCw size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
