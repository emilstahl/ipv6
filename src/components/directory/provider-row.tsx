import styles from './table.module.css';
import { BriefcaseBusiness, ChevronDown, Info, Clock } from 'lucide-react';
import { businessProviders, statusOf, type Provider } from '../../utils/providers';
import Technology from './technology';
import ProviderDetails from './provider-details';
import type { Filters } from '../../hooks/use-directory';
import { logoFor } from '../../utils/logos';
import Badge from '../badge';
function statusClass(provider: Provider) {
  const modifier = styles['status--' + statusOf(provider).toLocaleLowerCase('da')];
  return [styles.status, modifier].filter(Boolean).join(' ');
}
type RowProps = { provider: Provider; open: boolean; onToggle: () => void; filters: Filters };
export default function ProviderRow({ provider, open, onToggle, filters }: RowProps) {
  const { technology, setTechnology, businessOnly, setBusinessOnly } = filters;
  const date = provider.sources?.[0]?.date;
  const age = date ? new Date().getFullYear() - Number(date.slice(0, 4)) : 0;
  const logo = provider.url && logoFor(provider.url);
  const business = businessProviders.includes(provider.name);
  const note = provider.remark;
  return (
    <>
      <tr className={open ? styles.open : styles.row} onClick={onToggle}>
        <th scope="row">
          <div className={styles.provider}>
            <button className={styles.name} aria-expanded={open}>
              {logo ? (
                <img src={logo} alt="" width="22" height="22" />
              ) : (
                <span className={styles.avatar} aria-hidden="true">
                  {provider.name.charAt(0)}
                </span>
              )}
              {provider.name}
              <ChevronDown size={18} aria-hidden="true" />
            </button>
            {business && (
              <Badge
                icon={BriefcaseBusiness}
                pressed={businessOnly}
                title={businessOnly ? 'Vis alle udbydere' : 'Vis kun erhverv'}
                onClick={() => setBusinessOnly(!businessOnly)}
              >
                Erhverv
              </Badge>
            )}
          </div>
        </th>
        <td>
          <span className={statusClass(provider)} title={note}>
            <i />
            {statusOf(provider)}
            {note && <Info size={14} role="img" aria-label={note} />}
          </span>
        </td>
        <td>
          <Technology provider={provider} selected={technology} onSelect={setTechnology} />
        </td>
        <td className={styles.comment}>{!open && provider.comment}</td>
        <td>
          {date ? new Date(date).toLocaleDateString('da-DK', { month: 'short', year: 'numeric' }) : 'Ukendt'}
          {age >= 5 && (
            <>
              {' '}
              <Badge icon={Clock} tone="warning" title={`Kilden er ${age} år gammel`}>
                {age} år
              </Badge>
            </>
          )}
        </td>
      </tr>
      {open && <ProviderDetails provider={provider} />}
    </>
  );
}
