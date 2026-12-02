// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://icelandbhutan.is',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
