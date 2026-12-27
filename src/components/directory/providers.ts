type Source = { date?: string; name?: string; url?: string };
export type Provider = {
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

export const providers = Object.values(
  import.meta.glob<Provider>('../../../data/*.json', { eager: true, import: 'default' }),
).sort((a, b) => a.name.localeCompare(b.name, 'da'));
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
