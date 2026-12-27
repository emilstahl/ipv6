import { RotateCw } from 'lucide-react';
import { Fragment } from 'react';
import useAddress, { type Lookup, type Status } from '../hooks/use-address';
import { setConsent } from '../hooks/use-consent';
import styles from './connection-check.module.css';

const titles: Record<Exclude<Status, 'pending'>, string> = {
  ipv6: 'Du har IPv6-understøttelse',
  ipv4: 'Du har desværre ikke IPv6',
  error: 'Kunne ikke hente din adresse',
  ask: 'Afventer dit samtykke',
  denied: 'Din forbindelse er ikke tjekket',
};

function network({ as_name, asn, country_code }: Lookup) {
  const country = country_code && new Intl.DisplayNames('da', { type: 'region' }).of(country_code);
  return [as_name, asn, country].filter(Boolean).join(' · ');
}

export default function ConnectionCheck({ compact = false }: { compact?: boolean }) {
  const { status, ipv4, ipv6, ipv4Pending, ipv4Failed, refresh } = useAddress();
  const pending = status === 'pending';
  const main = ipv6 ?? ipv4;
  const busy = pending || ipv4Pending;
  const checked = status === 'ipv6' || status === 'ipv4';
  const skipped = status === 'ask' || status === 'denied';
  return (
    <div className={compact ? `${styles.check} ${styles.compact}` : styles.check}>
      {pending ? (
        <span className={`skeleton ${styles.icon}`} aria-hidden="true" />
      ) : (
        checked && (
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
        {status === 'error' && (
          <small>IPInfo svarede ikke. Tjek din forbindelse eller din adblocker, og prøv igen om lidt.</small>
        )}
        {status === 'denied' && (
          <button type="button" className={styles.allow} onClick={() => setConsent('granted')}>
            Tjek den nu via IPInfo
          </button>
        )}
        {(pending || checked) && (
          <small>
            IPv4{' '}
            {ipv4Pending ? (
              <span className="skeleton" style={{ width: '9em' }} aria-hidden="true" />
            ) : (
              <code>{ipv4?.ip ?? (ipv4Failed ? 'kunne ikke hentes' : 'ingen adresse')}</code>
            )}
            {ipv6 && ipv4 && ipv4.asn !== ipv6.asn && ` (${ipv4.as_name})`}
          </small>
        )}
        {(pending || checked) && (
          <small>{pending || !main ? <span className="skeleton" style={{ width: '16em' }} /> : network(main)}</small>
        )}
      </div>
      {/* aria-disabled rather than disabled, so the button keeps focus while looking up. */}
      {!skipped && (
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
      )}
    </div>
  );
}
