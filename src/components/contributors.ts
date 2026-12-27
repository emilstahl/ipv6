import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import process from 'node:process';
import hidden from './hidden-contributors.json';

export interface Contributor {
  username: string;
  name: string;
  description: string;
  image: string;
  website?: string;
  profile: string;
}

interface ListedContributor {
  login: string;
  type: string;
}

interface User {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  blog: string | null;
  html_url: string;
}

async function request<T>(path: string): Promise<T> {
  // Without a token GitHub allows 60 requests an hour, about one build.
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(`https://api.github.com/${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'ipv6-adresse.dk',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub returned ${response.status} for ${path}. Set GITHUB_TOKEN if you are rate limited.`);
  }
  return response.json() as Promise<T>;
}

const cacheDir = '.astro/github';
const maxAge = 24 * 60 * 60 * 1000;

// The dev server keeps responses on disk for a day, so restarts do not spend the rate limit.
// Builds always fetch fresh data.
async function github<T>(path: string): Promise<T> {
  if (!import.meta.env.DEV) return request<T>(path);
  const file = `${cacheDir}/${encodeURIComponent(path)}.json`;
  try {
    if (Date.now() - (await stat(file)).mtimeMs < maxAge) return JSON.parse(await readFile(file, 'utf8')) as T;
  } catch {
    // Missing or unreadable, so fetch it again.
  }
  const data = await request<T>(path);
  await mkdir(cacheDir, { recursive: true });
  await writeFile(file, JSON.stringify(data));
  return data;
}

// GitHub profiles often leave out the scheme, e.g. "example.com".
function websiteOf(blog: string | null) {
  const value = blog?.trim();
  if (!value) return;
  const url = URL.parse(value.includes('://') ? value : `https://${value}`);
  if (url?.protocol === 'https:' || url?.protocol === 'http:') return url.href;
}

export async function getContributors(): Promise<Contributor[]> {
  const listed: ListedContributor[] = [];
  for (let page = 1; ; page++) {
    const batch = await github<ListedContributor[]>(`repos/emilstahl/ipv6/contributors?per_page=100&page=${page}`);
    listed.push(...batch);
    if (batch.length < 100) break;
  }
  const hiddenLogins = new Set(hidden.map((login) => login.toLowerCase()));
  // GitHub lists them by number of commits, and Promise.all keeps that order.
  return Promise.all(
    listed
      .filter(({ login, type }) => type === 'User' && !hiddenLogins.has(login.toLowerCase()))
      .map(async ({ login }) => {
        const user = await github<User>(`users/${login}`);
        return {
          username: user.login,
          name: user.name?.trim() || user.login,
          description: user.bio?.trim() ?? '',
          image: user.avatar_url,
          website: websiteOf(user.blog),
          profile: user.html_url,
        };
      }),
  );
}
