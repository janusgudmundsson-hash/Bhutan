// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://icelandbhutan.is',
  output: 'server',
  trailingSlash: 'ignore',
  session: false,
  adapter: cloudflare({ imagesBindingName: false, imageService: 'passthrough' }),
});
