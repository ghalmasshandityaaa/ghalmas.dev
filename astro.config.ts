import { defineConfig } from 'astro/config';
import { DEFAULT_SITE_URL } from './config/default-site-url';
import { DENIED_FILES } from './config/denied-files';

export default defineConfig({
  // `||`, not `??`: an empty SITE_URL must also fall back.
  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
  site: process.env.SITE_URL || DEFAULT_SITE_URL,
  devToolbar: { enabled: false },
  vite: { server: { fs: { deny: DENIED_FILES } } },
});
