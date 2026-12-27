// Fetch logos for every ISP in data/.
// Usage: bun run fetch-all-logos [--commit]
// --commit commits changed logos with github-actions[bot] as the author.

import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { $, Glob } from 'bun';
import { fail } from './_utils';
import { fetchLogo, logoDirectory, stripWww } from './fetch-logo';

const botAuthor = 'github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>';
const root = fileURLToPath(new URL('..', import.meta.url));

const { values } = parseArgs({ options: { commit: { type: 'boolean', default: false } } });
if (!Bun.env.LOGO_DEV_TOKEN) fail('Missing LOGO_DEV_TOKEN. Add it to .env (see .env.example).');

// Keyed by file name, so each logo is only fetched once.
const hostnames = new Map<string, string>();
for await (const file of new Glob('data/*.json').scan(root)) {
  const { url } = await Bun.file(`${root}/${file}`).json();
  if (!url) continue;
  const { hostname } = new URL(url);
  hostnames.set(stripWww(hostname), hostname);
}

const queue = [...hostnames.values()].sort();
let saved = 0;
let failed = 0;

async function worker() {
  for (let hostname = queue.shift(); hostname; hostname = queue.shift()) {
    try {
      const path = await fetchLogo(hostname);
      if (path) saved++;
      console.log(path ? `Saved ${path}` : `No logo found for ${hostname}`);
    } catch (error) {
      failed++;
      console.error(`${hostname}: ${(error as Error).message}`);
    }
  }
}

await Promise.all(Array.from({ length: 8 }, worker));
console.log(`Saved ${saved} of ${hostnames.size} logos, ${failed} failed.`);

if (values.commit && saved > 0) {
  await $`git add -- ${logoDirectory}`.cwd(root);
  const { exitCode } = await $`git diff --cached --quiet -- ${logoDirectory}`.cwd(root).nothrow();
  if (exitCode === 0) {
    console.log('No logo changes to commit.');
  } else {
    // The path limit keeps other staged changes out of the commit.
    await $`git commit --author=${botAuthor} -m ${'chore: update ISP logos'} -- ${logoDirectory}`.cwd(root);
  }
}

if (failed > 0) process.exit(1);
