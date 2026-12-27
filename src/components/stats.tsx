import styles from './stats.module.css';
import Pin, { type PinStatus } from './pin';

type Source = { date?: string };
type Provider = {
  name: string;
  url: string;
  ipv6: boolean;
  partial?: boolean;
  sources?: Source[];
};

const providers = Object.values(
  import.meta.glob('../../data/*.json', {
    eager: true,
    import: 'default',
  }) as Record<string, Provider>,
);

const order = [
  'www.3.dk',
  'asom-net.dk',
  'www.altibox.dk',
  'bahnhofinternet.dk',
  'bornfiber.dk',
  'dstny.dk',
  'www.flexfone.dk',
  'www.flexii.dk',
  'www.deic.dk',
  'www.globalconnect.dk',
  'ka-net.dk',
  'lollands.net',
  'nemnet.dk',
  'www.oister.dk',
  'www.ringstednet.dk',
  'starlink.com',
  'td-k.dk',
  'www.telmore.dk',
  'vios.dk',
  'yderholm-antenneforening.dk',
  'www.bolignet.dk',
  'www.eesy.dk',
  'www.dansknet.dk',
  'www.ewii.dk',
  'fastspeed.dk',
  'fiberby.dk',
  'www.hiper.dk',
  'k-net.dk',
  'netnoerden.dk',
  'www.norlys.dk',
  'sentia.com',
  'tdcerhverv.dk',
  'yousee.dk',
  'www.aura.dk',
  'andels.net',
  'bolignet-aarhus.dk',
  'www.cbb.dk',
  'www.callme.dk',
  'www.dktv.dk',
  'www.fibia.dk',
  'www.glenten.dk',
  'www.greentel.dk',
  'www.kazoom.dk',
  'www.lebara.dk',
  'nef.dk',
  'parknet.dk',
  'skywire.dk',
  'www.telenor.dk',
  'tunenet.dk',
  'ipnordic.dk',
];
const host = (provider: Provider) => new URL(provider.url).hostname;
providers.sort((a, b) => order.indexOf(host(a)) - order.indexOf(host(b)));

const groups: { key: PinStatus; title: string; description: string; members: Provider[] }[] = [
  {
    key: 'full',
    title: 'Fuld IPv6-understøttelse',
    description: 'Alle kunder har mulighed for at få IPv6. Nogle af udbyderne leverer dog kun til erhverv.',
    members: providers.filter((p) => p.ipv6 && !p.partial),
  },
  {
    key: 'partial',
    title: 'Delvis IPv6-understøttelse',
    description: 'Nogle kunder kan få IPv6, for eksempel erhvervskunder eller fiberkunder.',
    members: providers.filter((p) => p.ipv6 && p.partial),
  },
  {
    key: 'none',
    title: 'Ingen IPv6-understøttelse',
    description: 'Udbyderen tilbyder ikke IPv6 til nogen kunder på nuværende tidspunkt.',
    members: providers.filter((p) => !p.ipv6),
  },
];

const dates = providers
  .filter((p) => p.ipv6)
  .map(
    (p) =>
      p.sources
        ?.map((source) => source.date)
        .filter(Boolean)
        .sort()[0],
  )
  .filter((date): date is string => Boolean(date))
  .map(Date.parse)
  .filter(Number.isFinite)
  .sort((a, b) => a - b);
const supported = dates.length;
const firstKnownYear = new Date(dates[0]).getUTCFullYear();
const currentYear = new Date().getFullYear();

function TrendChart({ mobile = false }: { mobile?: boolean }) {
  const width = mobile ? 350 : 1220;
  const height = mobile ? 260 : 340;
  const left = 30;
  const right = mobile ? 40 : 40;
  const top = mobile ? 22 : 25;
  const bottom = mobile ? 32 : 32;
  const max = Math.max(34, supported);
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const start = Date.UTC(firstKnownYear, 0);
  const end = Date.UTC(currentYear + 1, 0);
  const x = (date: number) => left + ((date - start) / (end - start)) * plotWidth;
  const y = (count: number) => top + (1 - count / max) * plotHeight;
  const line =
    dates.map((date, index) => (index ? `H ${x(date)} V ${y(index + 1)}` : `M ${x(date)} ${y(1)}`)).join(' ') +
    ` H ${x(end)}`;
  const area = `${line} V ${y(0)} H ${x(dates[0])} Z`;
  const gridValues = [10, 20, 30].filter((value) => value <= max);
  const yearMarks = (mobile ? [firstKnownYear, 2020, 2025] : [firstKnownYear, 2017, 2019, 2021, 2023, 2025]).filter(
    (year) => year <= currentYear,
  );
  const yearX = (year: number) =>
    left + ((year - firstKnownYear) / Math.max(1, currentYear + 1 - firstKnownYear)) * plotWidth;

  return (
    <svg
      className={`${styles['stats-chart']} ${styles[mobile ? 'stats-chart-mobile' : 'stats-chart-desktop']}`}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Antal udbydere med IPv6 er vokset til ${supported}`}
    >
      {gridValues.map((value) => (
        <g key={value}>
          <line x1={left} x2={width - right} y1={y(value)} y2={y(value)} className={styles['stats-gridline']} />
          <text x="0" y={y(value) + 5} className={styles['stats-axis-label']}>
            {value}
          </text>
        </g>
      ))}
      <line x1={left} x2={width - right} y1={y(0)} y2={y(0)} className={styles['stats-gridline']} />
      <path d={area} className={styles['stats-area']} />
      <path d={line} className={styles['stats-line']} />
      <circle cx={x(end)} cy={y(supported)} r="5" className={styles['stats-point']} />
      <text x={width - right + 8} y={y(supported) + 5} className={styles['stats-end-label']}>
        {supported}
      </text>
      {yearMarks.map((year) => (
        <text key={year} x={yearX(year)} y={height - 5} textAnchor="middle" className={styles['stats-axis-label']}>
          {year}
        </text>
      ))}
    </svg>
  );
}

export default function Stats() {
  return (
    <>
      <section className={styles['stats-section']} aria-labelledby="stats-heading">
        <h2 id="stats-heading">Hvem har IPv6?</h2>
        <p className={styles['stats-intro']}>
          Der er {providers.length} danske internetudbydere på listen. {groups[0].members.length} af dem har fuld
          understøttelse, og {groups[2].members.length} har slet ingen.
        </p>
        {groups.map(({ key, title, description, members }) => (
          <article key={key} className={styles['support-row']}>
            <div>
              <div className={styles['support-count']}>
                {members.length}
                <span>{Math.round((members.length / providers.length) * 100)}%</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <a href={`?ipv6=${key}#udbydere`}>Vis de {members.length} i listen</a>
            </div>
            <div className={styles.pins}>
              {members.map((provider) => (
                <a
                  key={provider.url}
                  className={styles.pin}
                  href={provider.url}
                  title={provider.name}
                  aria-label={provider.name}
                >
                  <Pin name={provider.name} url={provider.url} status={key} />
                </a>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className={styles['trend-section']} aria-labelledby="trend-heading">
        <h2 id="trend-heading">Udviklingen over tid</h2>
        <p className={styles['trend-intro']}>
          Antal udbydere på listen med fuld eller delvis IPv6-understøttelse, baseret på den ældste registrerede kilde
          pr. udbyder.
        </p>
        <TrendChart />
        <TrendChart mobile />
      </section>
    </>
  );
}
