import styles from './details.module.css';
import { ArrowUpRight } from 'lucide-react';
import { type Provider, formatDate, pathOf, sourceTitle } from '../../utils/providers';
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
            <b>Kilder</b>
            {provider.sources?.map((source, index) => {
              const title = sourceTitle(source.name);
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
          </div>
          <div>
            <b>Præfiks</b>
            {provider.assignedprefix || 'Ukendt'}
            <a href={pathOf(provider)}>Flere detaljer</a>
            {provider.url && (
              <a href={provider.url} target="_blank" rel="noreferrer">
                <ArrowUpRight size={14} /> Udbyderens hjemmeside
              </a>
            )}
          </div>
        </div>
      </td>
    </tr>
  );
}
