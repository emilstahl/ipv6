// Fetch a logo from logo.dev and store it as assets/isp-logos/<hostname>.webp,
// with any leading "www." stripped from the file name.
// Usage: bun run fetch-logo <hostname>
// Requires LOGO_DEV_TOKEN (a publishable key), e.g. in .env.

import { fail, invariant } from './_utils';

export const logoDirectory = 'assets/isp-logos';

export const stripWww = (hostname: string) => hostname.replace(/^www\./, '');

// Follow the site's redirects to learn whether www or non-www is canonical.
// Redirects to an unrelated domain are ignored.
async function canonicalHostname(hostname: string): Promise<string> {
  const bare = stripWww(hostname);
  for (const candidate of [bare, `www.${bare}`]) {
    try {
      const { url } = await fetch(`https://${candidate}`, { signal: AbortSignal.timeout(10_000) });
      const final = new URL(url).hostname;
      return stripWww(final) === bare ? final : candidate;
    } catch {
      // Try the other variant.
    }
  }
  console.warn(`Could not reach ${bare}; using ${hostname}`);
  return hostname;
}

// Returns the saved path, or null if logo.dev has no logo for the hostname.
export async function fetchLogo(input: string): Promise<string | null> {
  const token = Bun.env.LOGO_DEV_TOKEN;
  const hostname = input.toLowerCase();
  invariant(/^([a-z0-9-]+\.)+[a-z0-9-]+$/.test(hostname), `Invalid hostname: ${input}`);
  invariant(token, 'Missing LOGO_DEV_TOKEN. Add it to .env (see .env.example).');

  const url = new URL(`https://img.logo.dev/${await canonicalHostname(hostname)}`);
  url.search = new URLSearchParams({
    token,
    format: 'webp',
    size: '256',
    // Return 404 instead of a generated monogram when there is no logo.
    fallback: '404',
  }).toString();

  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (response.status === 404) return null;
  invariant(response.ok, `logo.dev request failed: ${response.status} ${response.statusText}`);

  const type = response.headers.get('content-type');
  invariant(type?.startsWith('image/webp'), `Expected a WebP image, got ${type}`);

  const path = `${logoDirectory}/${stripWww(hostname)}.webp`;
  await Bun.write(new URL(`../${path}`, import.meta.url), await response.arrayBuffer());
  return path;
}

if (import.meta.main) {
  const [hostname] = Bun.argv.slice(2);
  if (!hostname) fail('Usage: bun run fetch-logo <hostname>');

  try {
    const path = await fetchLogo(hostname);
    if (!path) fail(`No logo found for ${hostname}`);
    console.log(`Saved ${path}`);
  } catch (error) {
    fail((error as Error).message);
  }
}
