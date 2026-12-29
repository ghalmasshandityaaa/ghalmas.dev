import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || 'https://ghalmas.dev',
  devToolbar: { enabled: false },
  vite: {
    server: {
      fs: {
        // Retain Vite's defaults and keep the source résumé private during development.
        deny: [
          '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
          '**/*.pdf', '**/*:Zone.Identifier',
        ],
      },
    },
  },
});
