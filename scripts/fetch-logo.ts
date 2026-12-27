// Fetch a logo from logo.dev and store it as assets/isp-logos/<hostname>.webp,
// with any leading "www." stripped from the file name.
// Usage: bun run fetch-logo <hostname>
// Requires LOGO_DEV_TOKEN (a publishable key), e.g. in .env.

const [input] = Bun.argv.slice(2);
const token = Bun.env.LOGO_DEV_TOKEN;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (!input) fail('Usage: bun run fetch-logo <hostname>');

const hostname = input.toLowerCase();
if (!/^([a-z0-9-]+\.)+[a-z0-9-]+$/.test(hostname)) fail(`Invalid hostname: ${input}`);
if (!token) fail('Missing LOGO_DEV_TOKEN. Add it to .env (see .env.example).');

const bare = hostname.replace(/^www\./, '');

// Follow the site's redirects to learn whether www or non-www is canonical.
// Redirects to an unrelated domain are ignored.
async function canonicalHostname(): Promise<string> {
  for (const candidate of [bare, `www.${bare}`]) {
    try {
      const { url } = await fetch(`https://${candidate}`, { signal: AbortSignal.timeout(10_000) });
      const final = new URL(url).hostname;
      return final.replace(/^www\./, '') === bare ? final : candidate;
    } catch {
      // Try the other variant.
    }
  }
  console.warn(`Could not reach ${bare}; using ${hostname}`);
  return hostname;
}

const canonical = await canonicalHostname();
console.log(`Canonical hostname: ${canonical}`);

const url = new URL(`https://img.logo.dev/${canonical}`);
url.search = new URLSearchParams({
  token,
  format: 'webp',
  size: '256',
  // Return 404 instead of a generated monogram when there is no logo.
  fallback: '404',
}).toString();

const response = await fetch(url);
if (response.status === 404) fail(`No logo found for ${canonical}`);
if (!response.ok) fail(`logo.dev request failed: ${response.status} ${response.statusText}`);

const type = response.headers.get('content-type');
if (!type?.startsWith('image/webp')) fail(`Expected a WebP image, got ${type}`);

const path = `assets/isp-logos/${bare}.webp`;
await Bun.write(new URL(`../${path}`, import.meta.url), await response.arrayBuffer());
console.log(`Saved ${path}`);
