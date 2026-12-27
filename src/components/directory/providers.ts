type Source = { date?: string; name?: string; url?: string };
export type Provider = {
  // Derived from the data file name, so the URL survives a provider changing its name.
  slug: string;
  file: string;
  b2b?: boolean;
  name: string;
  url?: string;
  ipv6?: boolean;
  partial?: boolean;
  assignedprefix?: string;
  remark?: string;
  comment?: string;
  technologies?: string[];
  sources?: Source[];
};

const files = import.meta.glob<Omit<Provider, 'slug' | 'file'>>('../../../data/*.json', {
  eager: true,
  import: 'default',
});
export const providers: Provider[] = Object.entries(files)
  .map(([path, data]) => {
    const file = path.slice(path.lastIndexOf('/') + 1);
    const slug = file
      .slice(0, -'.json'.length)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    return { ...data, slug, file };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'da'));
export const pathOf = (provider: Provider) => `/udbyder/${provider.slug}/`;
export const formatDate = (date?: string) =>
  date
    ? new Intl.DateTimeFormat('da-DK', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(`${date}T12:00:00`),
      )
    : 'Ukendt';
export const sourceTitle = (name?: string) => (name === 'ISP' ? 'Udbyderens website' : name || 'Kilde');
export const technologies = [...new Set(providers.flatMap((provider) => provider.technologies ?? []))].sort((a, b) =>
  a.localeCompare(b, 'da'),
);
export const statusOf = (provider: Provider) => (provider.ipv6 ? (provider.partial ? 'Delvis' : 'Ja') : 'Nej');

export const rank = (provider: Provider) => (provider.partial ? 1 : provider.ipv6 ? 0 : 2);
export const businessProviders = [
  'Dstny (tidl. ipvision)',
  'Flexfone',
  'GlobalConnect',
  'ipnordic',
  'Sentia',
  'TD-K',
  'TDC Erhverv',
];
const fullCount = providers.filter((provider) => provider.ipv6 === true && !provider.partial).length;
const partialCount = providers.filter((provider) => provider.partial === true).length;
const noneCount = providers.length - fullCount - partialCount;
export const statusOptions = [
  ['all', 'Alle', providers.length],
  ['full', 'Fuld', fullCount],
  ['partial', 'Delvis', partialCount],
  ['none', 'Ingen', noneCount],
] as const;
