import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://ipv6-adresse.dk',
  integrations: [react()],
  trailingSlash: 'never',
  // Contributor avatars are downloaded and served from our own domain.
  image: { domains: ['avatars.githubusercontent.com'] },
});
