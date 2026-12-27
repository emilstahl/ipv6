import styles from './address-bits.module.css';

function groups(ip: string) {
  if (!ip.includes(':')) return ip.split('.').map(Number);
  const [left, right] = ip.split('::').map((part) => (part ? part.split(':') : []));
  const end = right ?? [];
  return [...left, ...Array(8 - left.length - end.length).fill('0'), ...end].map((value) => parseInt(value, 16));
}

// 8 rows of 16 bits, the size of an IPv6 address. IPv4 only fills the first two.
function rows(ip = '') {
  const v6 = ip.includes(':');
  const size = v6 ? 16 : 8;
  const values = ip ? groups(ip) : [];
  const bits = values.map((value) => value.toString(2).padStart(size, '0')).join('');
  return Array.from({ length: 8 }, (_, row) => {
    const perRow = 16 / size;
    const label = values
      .slice(row * perRow, (row + 1) * perRow)
      .map((value) => value.toString(v6 ? 16 : 10))
      .join('.');
    const bytes = [0, 8].map((offset) => Array.from({ length: 8 }, (_, i) => bits[row * 16 + offset + i]));
    return { label, bytes };
  });
}

export default function AddressBits({ ip, pending = false }: { ip?: string; pending?: boolean }) {
  const one = ip?.includes(':') ? styles.green : styles.orange;
  return (
    <>
      <div className={styles.heading}>
        Din adresse i bits{' '}
        {pending ? <span className={`skeleton ${styles.address}`} aria-hidden="true" /> : <code>{ip}</code>}
      </div>
      <div className={pending ? `${styles.matrix} ${styles.pending}` : styles.matrix}>
        <div className={styles.rows} aria-hidden="true">
          {rows(ip).map(({ label, bytes }, row) => (
            <div className={styles.row} key={row}>
              <code>{label}</code>
              {bytes.map((byte, i) => (
                <div className={styles.byte} key={i}>
                  {byte.map((bit, j) => (
                    <i
                      key={j}
                      className={bit === '1' ? one : bit === '0' ? styles.zero : styles.empty}
                      // Position in the diagonal shimmer while the address is being looked up.
                      style={pending ? { animationDelay: `${(row + i * 8 + j) * 45}ms` } : undefined}
                    />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
