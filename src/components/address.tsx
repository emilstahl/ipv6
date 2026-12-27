import styles from './address.module.css'
import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'

function groups(ip: string) {
  if (!ip.includes(':')) return ip.split('.').map(Number)
  const [left, right] = ip.split('::').map(part => part ? part.split(':') : [])
  const end = right ?? []
  return [...left, ...Array(8 - left.length - end.length).fill('0'), ...end]
    .map(value => parseInt(value, 16))
}

export default function Address() {
  const [ip, setIp] = useState<string>()
  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    fetch('https://api64.ipify.org?format=json', { signal: controller.signal })
      .then(response => response.json())
      .then(result => setIp(result.ip || ''))
      .catch(() => setIp(''))
      .finally(() => window.clearTimeout(timeout))
    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [])
  const v6 = ip?.includes(':')
  return <section className={styles.hero}>
    <div className={`wrap ${styles.intro}`}>
      <div>
        <h1>Vi er løbet tør for<br/> IPv4-adresser</h1>
        <p>Derfor er det på tide, at internetudbyderne giver deres kunder den nye version, IPv6. Nogle har allerede gjort det, andre er i gang, og så er der den klassiske ingen tidshorisont.</p>
        <div className={styles.check} role="status">
          {v6 && <Check className={styles['check-icon']} size={48} aria-hidden="true" />}
          <div><strong>{ip === undefined ? 'Tjekker din forbindelse…' : !ip ? 'Kunne ikke hente din adresse' : v6 ? 'Du har IPv6-understøttelse' : 'Du bruger IPv4'}</strong>
          <small>{ip}</small></div>
        </div>
        <a className="button" href="#udbydere">Find en udbyder med IPv6</a>
      </div>
      <div className={styles.bits}>
        <div>Din adresse i bits <code>{ip}</code></div>
        <div className={styles.matrix}>
          {ip && groups(ip).map((value, index) => <div key={index}>
            <code>{value.toString(v6 ? 16 : 10)}</code>
            {value.toString(2).padStart(v6 ? 16 : 8, '0').split('').map((bit, i) =>
              <i key={i} className={bit === '1' ? styles.one : ''}/>)}
          </div>)}
        </div>
        IPv6 har 128 bit mod kun 32 i IPv4. Det giver plads til op til 3,4 × 10³⁸ adresser, hvor IPv4 kun har 4,3 milliarder.
        <a href="https://da.wikipedia.org/wiki/IPv6">Læs mere på Wikipedia</a>
      </div>
    </div>
  </section>
}
