import styles from './details.module.css';
import { ArrowUpRight } from 'lucide-react';
import { type Provider } from './providers';
const formatDate = (date?: string) =>
  date
    ? new Intl.DateTimeFormat('da-DK', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(`${date}T12:00:00`),
      )
    : 'Ukendt';
export default function ProviderDetails({ provider }: { provider: Provider }) {
  const note = provider.remark;
  return (
    <tr>
      <td className={styles.cell} colSpan={5}>
        <div className={styles.details}>
          <div>
            {note && (
              <>
                <b>Bemærk</b>
                <p>{note}</p>
              </>
            )}
            <b>Kommentar</b>
            <p>{provider.comment || 'Ingen kommentar.'}</p>
          </div>
          <div>
            <b>Præfiks</b>
            {provider.assignedprefix || 'Ukendt'}
            <b>Kilder</b>
            {provider.sources?.map((source, index) => {
              const title = source.name === 'ISP' ? 'Udbyderens website' : source.name || 'Kilde';
              return (
                <div key={index}>
                  {source.url ? (
                    <a href={source.url} target="_blank" rel="noreferrer">
                      <ArrowUpRight size={14} /> {title}
                    </a>
                  ) : (
                    title
                  )}
                  {source.url && <small>{new URL(source.url).hostname.replace(/^www[.]/, '')}</small>}
                  <small>{formatDate(source.date)}</small>
                </div>
              );
            })}
            {provider.url && <a href={provider.url}>Se siden om udbyderen</a>}
          </div>
        </div>
      </td>
    </tr>
  );
}
