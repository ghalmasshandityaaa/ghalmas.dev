# ghalmas.dev

Use Node.js 24 LTS and npm 11. This is a static Astro 7 site.

```sh
npm ci
npm run dev
```

Open the local address printed by Astro. For a production preview:

```sh
npm run check
npm run build
npm run preview
```

Canonical URLs default to `https://ghalmas.dev`. To use another origin, set `SITE_URL` when building, for example `SITE_URL=https://example.com npm run build`.

Edit work history and profile links in `src/data/career.ts`. The opening illustration is in `src/components/Overture.astro` and the work sequence in `src/components/Journey.astro`.

Publish only `dist/`. Keep the private résumé PDF outside `public/` and out of version control.
