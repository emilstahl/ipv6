const files = import.meta.glob<string>('/assets/isp-logos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
// Keyed by file name, which is the hostname without "www.".
const logos = new Map(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.webp'.length), url]),
);

export const logoFor = (providerUrl: string) => logos.get(new URL(providerUrl).hostname.replace(/^www\./, ''));
