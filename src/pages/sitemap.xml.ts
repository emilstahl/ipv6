import { execFileSync } from 'node:child_process';
import type { APIRoute } from 'astro';
import { pathOf, providers } from '../components/directory/providers';

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();

// A shallow clone would date every file by the newest commit, so leave lastmod out there.
function lastModified() {
  try {
    if (git('rev-parse', '--is-shallow-repository') === 'true') return () => '';
    return (file: string) => git('log', '-1', '--format=%cI', '--', `data/${file}`);
  } catch {
    return () => '';
  }
}

export const GET: APIRoute = ({ site }) => {
  const dateOf = lastModified();
  const entry = (path: string, date = '') =>
    `<url><loc>${new URL(path, site)}</loc>${date && `<lastmod>${date}</lastmod>`}</url>`;
  const urls = [
    entry('/'),
    entry('/bidragydere/'),
    ...providers.map((provider) => entry(pathOf(provider), dateOf(provider.file))),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
