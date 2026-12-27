import { useEffect, useRef } from 'react';
import useConsent, { getConsent, setConsent } from '../hooks/use-consent';
import styles from './consent-dialog.module.css';

export default function ConsentDialog() {
  const consent = useConsent();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (consent === 'ask') dialog.current?.showModal();
    else dialog.current?.close();
  }, [consent]);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="consent-title"
      aria-describedby="consent-text"
      // Dismissing with Escape is a no for this page view only.
      onClose={() => {
        if (getConsent() === 'ask') setConsent('denied', { remember: false });
      }}
    >
      <h2 id="consent-title">Må vi tjekke din forbindelse?</h2>
      <p id="consent-text">
        Din browser har bedt om ikke at blive sporet. For at se, om du har IPv6, skal den kontakte den eksterne tjeneste{' '}
        <a href="https://ipinfo.io">IPInfo</a>, som dermed får dine IPv4- og IPv6-adresser at se og fortæller os,
        hvilket netværk og land de hører til. Vi gør det kun, hvis du siger ja.
      </p>
      <div className={styles.actions}>
        <button type="button" className="button" onClick={() => setConsent('denied')}>
          Nej tak
        </button>
        <button type="button" className="button" onClick={() => setConsent('granted')}>
          Ja, tjek min forbindelse
        </button>
      </div>
    </dialog>
  );
}
