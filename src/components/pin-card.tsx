import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Cable, Clock } from 'lucide-react';
import styles from './pin-card.module.css';
import Pin, { type PinStatus } from './pin';
import Badge from './badge';
import { formatDate, pathOf, type Provider } from '../utils/providers';
import { ageOf, lastReported } from '../utils/provider-content';
import { icons, labels, sortTechnologies, statusIcons, supportOn } from '../utils/technologies';

const statusLabels: Record<PinStatus, string> = { full: 'Fuld IPv6', partial: 'Delvis IPv6', none: 'Ingen IPv6' };

const openDelay = 250;
const closeDelay = 100;
// Once a card has been shown, moving to a neighbouring pin opens the next one right away.
const warmPeriod = 300;
const margin = 8;

let closeOpenCard: (() => void) | null = null;
let lastClosed = 0;

type Props = { provider: Provider & { url: string }; status: PinStatus };

export default function PinCard({ provider, status }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const timer = useRef<number>(undefined);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpen(false);
  }, []);

  const show = () => {
    window.clearTimeout(timer.current);
    if (closeOpenCard !== hide) closeOpenCard?.();
    closeOpenCard = hide;
    setOpen(true);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      lastClosed = Date.now();
    };
  }, [open, hide]);

  // Keep the card inside the viewport: nudge it sideways, and place it below the pin when there is no room above.
  useLayoutEffect(() => {
    if (!open || !anchor.current || !card.current) return;
    const pin = anchor.current.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height, style, dataset } = card.current;
    const centered = pin.left + pin.width / 2 - width / 2;
    const maxLeft = document.documentElement.clientWidth - width - margin;
    const left = Math.max(margin, Math.min(centered, maxLeft));
    style.left = `${left - pin.left}px`;
    style.transformOrigin = `${pin.left + pin.width / 2 - left}px ${pin.top < height + margin ? 'top' : 'bottom'}`;
    dataset.side = pin.top < height + margin ? 'bottom' : 'top';
  }, [open]);

  const date = lastReported(provider);
  const age = ageOf(date);
  const note = provider.remark ?? provider.comment;

  return (
    <span
      ref={anchor}
      className={styles.anchor}
      onPointerEnter={(event) => {
        // A tap goes straight to the provider page.
        if (event.pointerType === 'touch') return;
        window.clearTimeout(timer.current);
        if (open || Date.now() - lastClosed < warmPeriod || (closeOpenCard && closeOpenCard !== hide)) show();
        else timer.current = window.setTimeout(show, openDelay);
      }}
      onPointerLeave={() => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
          if (closeOpenCard === hide) closeOpenCard = null;
          hide();
        }, closeDelay);
      }}
    >
      <a
        className={styles.pin}
        href={pathOf(provider)}
        aria-label={provider.name}
        aria-describedby={open ? id : undefined}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) show();
        }}
        onBlur={hide}
      >
        <Pin name={provider.name} url={provider.url} status={status} />
      </a>
      {open && (
        <span ref={card} id={id} role="tooltip" className={styles.card}>
          <strong className={styles.name}>{provider.name}</strong>
          <span className={`${styles.status} ${styles[status]}`}>{statusLabels[status]}</span>
          {note && <span className={styles.note}>{note}</span>}
          {provider.technologies && (
            <span className={styles.technologies}>
              {sortTechnologies(provider.technologies).map((item) => {
                const support = provider.partial ? supportOn(provider, item) : 'delvist';
                const StatusIcon = support === 'delvist' ? null : statusIcons[support];
                return (
                  <Badge key={item} icon={icons[item as keyof typeof icons] ?? Cable}>
                    {labels[item] ?? item}
                    {StatusIcon && (
                      <StatusIcon className={styles[support]} size={12} role="img" aria-label={`IPv6: ${support}`} />
                    )}
                  </Badge>
                );
              })}
            </span>
          )}
          <span className={styles.meta}>
            {provider.assignedprefix && <span>Præfiks: {provider.assignedprefix}</span>}
            <span>Senest oplyst: {formatDate(date)}</span>
            {age >= 5 && (
              <Badge icon={Clock} tone="warning">
                {age} år
              </Badge>
            )}
          </span>
        </span>
      )}
    </span>
  );
}
