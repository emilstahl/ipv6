import AddressBits from './address-bits'
import styles from './address.module.css'
import { useEffect, useState } from 'react'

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
          {ip && (
            <span className={styles['check-icon']} aria-hidden="true">
              <img src={v6 ? '/ipv6.svg' : '/ipv4.svg'} alt="" />
              <img src={v6 ? '/tick.svg' : '/cross.svg'} alt="" />
            </span>
          )}
          <div><strong>{ip === undefined ? 'Tjekker din forbindelse…' : !ip ? 'Kunne ikke hente din adresse' : v6 ? 'Du har IPv6-understøttelse' : 'Du har desværre ikke IPv6'}</strong>
          <small title={ip}>{ip}</small></div>
        </div>
        <a className="button" href="#udbydere">Find en udbyder med IPv6</a>
      </div>
      <div className={styles.bits}>
        <AddressBits ip={ip} />
        IPv6 har 128 bit mod kun 32 i IPv4. Det giver plads til op til 3,4 × 10³⁸ adresser, hvor IPv4 kun har 4,3 milliarder.
        <a href="https://da.wikipedia.org/wiki/IPv6">Læs mere på Wikipedia</a>
      </div>
    </div>
  </section>
}
