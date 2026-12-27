import styles from './address-bits.module.css'

function groups(ip: string) {
  if (!ip.includes(':')) return ip.split('.').map(Number)
  const [left, right] = ip.split('::').map(part => part ? part.split(':') : [])
  const end = right ?? []
  return [...left, ...Array(8 - left.length - end.length).fill('0'), ...end]
    .map(value => parseInt(value, 16))
}

export default function AddressBits({ ip }: { ip?: string }) {
  const v6 = ip?.includes(':')
  return (
    <>
      <div className={styles.heading}>Din adresse i bits <code>{ip}</code></div>
      <div className={styles.matrix}>
        {ip && groups(ip).map((value, index) => <div key={index}>
          <code>{value.toString(v6 ? 16 : 10)}</code>
          {value.toString(2).padStart(v6 ? 16 : 8, '0').split('').map((bit, i) =>
            <i key={i} className={bit === '1' ? styles.one : ''}/>)}
        </div>)}
      </div>
    </>
  )
}
