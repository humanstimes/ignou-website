import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  publicDir: './public',
  outDir: './dist',
  site: process.env.PUBLIC_SITE_URL || 'https://ignous.in',
  build: {
    format: 'directory',
  },
  trailingSlash: 'always',
});
