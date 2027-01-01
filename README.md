# ghalmas.dev

**Portfolio and CV of Ghalmas Shanditya Putra Agung — Senior Backend Engineer based in Jakarta, Indonesia.**

[Live Site](https://ghalmas.dev) · [CV](https://ghalmas.dev/cv/) · [LinkedIn](https://www.linkedin.com/in/ghalmas-shanditya-putra-agung/) · [GitHub](https://github.com/ghalmasshandityaaa)

![Astro 7](https://img.shields.io/badge/Astro-7-BC52F2?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square)
![Bun](https://img.shields.io/badge/Bun-1.4.5-000000?style=flat-square)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square)

Astro builds the portfolio and print-ready CV as static pages. An optional Cloudflare Worker handles contact form submissions.

## Pages

- `/` opens with a portrait and name made of particles. Follow the reflection in the glasses through a nebula to a planet, where six stones sink and a ring of ancient Roman letters lights up among the trees. Move the pointer to scatter nearby particles or scroll back to retrace the journey.
- `/#experience` jumps to five career scenes. At `/#systems`, select a stone to explore an architecture diagram, or scroll on to the observatory. Each diagram has its own link, such as `/#systems-pricing`. With reduced motion, the illustrations and diagrams appear in reading order.
- `/about/` describes Ghalmas’s path into backend engineering.
- `/work/` lists five case studies: `/work/market-data/`, `/work/payments/`, `/work/warehouse/`, `/work/video/`, and `/work/hris/`.
- `/contact/` offers an inquiry form and profile links.
- `/cv/` includes work history and education. Use the browser’s print dialog to print or save a PDF.

The site supports keyboard navigation and respects `prefers-reduced-motion`.

## Tech Stack

| Category   | Tools                                                              |
| ---------- | ------------------------------------------------------------------ |
| Framework  | Astro 7                                                            |
| Language   | TypeScript (`astro/tsconfigs/strictest`)                           |
| Styling    | Vanilla CSS, self-hosted Instrument Sans                           |
| Runtime    | Bun 1.4.5, Node.js `>=22.23.4`                                     |
| Quality    | ESLint, Prettier, `astro check`, `bun:test`, Lefthook              |
| Deployment | Static hosting or Cloudflare Workers with optional Resend delivery |

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) `1.4.5`
- Node.js `>=22.23.4`
- Git

### Local Development

```sh
git clone https://github.com/ghalmasshandityaaa/ghalmas.dev.git
cd ghalmas.dev
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by Astro. To preview the production build:

```sh
bun run build
bun run preview
```

## Scripts

| Command                | Description                                            |
| ---------------------- | ------------------------------------------------------ |
| `bun run dev`          | Start the development server                           |
| `bun run build`        | Build the static site to `dist/`                       |
| `bun run preview`      | Preview the production build locally                   |
| `bun run check`        | Type-check Astro and TypeScript files                  |
| `bun run lint`         | Run ESLint                                             |
| `bun run lint:fix`     | Run ESLint and apply safe fixes                        |
| `bun run format`       | Format the project with Prettier                       |
| `bun run format:check` | Check formatting without changing files                |
| `bun run test`         | Run unit tests with `bun:test`                         |
| `bun run validate`     | Run format check, lint, type check, and tests in order |
| `bun run deploy`       | Deploy the Worker and static assets with Wrangler      |

## Environment

Build-time settings:

| Variable              | Default               | Purpose                                                                          |
| --------------------- | --------------------- | -------------------------------------------------------------------------------- |
| `SITE_URL`            | `https://ghalmas.dev` | Origin for canonical URLs and `og:url`. An empty value uses the default.         |
| `PUBLIC_CONTACT_MODE` | `demo`                | Set to `live` only when deploying with the [contact Worker](#live-contact-form). |

```sh
SITE_URL=https://example.com bun run build
```

By default, the contact form runs in demo mode both locally and after deployment. It sends no form data.

## Project Structure

```text
.
├── config/            # Build and dev-server configuration
├── public/            # Static icons and assets copied to dist/
├── src/
│   ├── features/      # Self-contained feature modules
│   │   ├── about/      # Background and career narrative
│   │   ├── career/     # Work history data
│   │   ├── contact/    # Footer and profile links
│   │   ├── cv/         # CV page, education, print controls
│   │   ├── flight/     # Continuous home particle animation
│   │   ├── hero/       # Name and portrait
│   │   ├── inquiry/    # Contact form
│   │   ├── journey/    # Illustrated career scenes
│   │   ├── layout/     # Head, SEO, Open Graph, skip link
│   │   ├── navigation/ # Site navigation
│   │   ├── scope/      # Interactive architecture diagrams
│   │   └── work/       # Case study index and detail pages
│   ├── layouts/       # Shared page layout
│   ├── pages/         # Astro routes
│   └── shared/        # Reusable DOM, math, SVG, and style utilities
├── tests/             # Unit tests
├── astro.config.ts
├── wrangler.jsonc     # Worker and static asset configuration
└── package.json
```

## Editing Content

- **Work experience:** edit files in `src/features/career/data/`.
- **Education:** edit `src/features/cv/data/education.ts`.
- **Profile links:** edit `src/features/contact/data/profile-links.ts`.

## Testing and Quality

Run `bun run validate` for formatting, lint, type checks, and unit tests. Check layouts on desktop and mobile, try keyboard navigation and reduced motion, and inspect `/cv/` in print preview.

Lefthook installs Git hooks during `bun install`:

- **Pre-commit:** blocks private files, formats and lints staged files, type-checks, and runs tests.
- **Pre-push:** requires a clean working tree, runs `bun run validate`, and builds the site.

## Deployment

Deployment is manual. Build and verify locally first:

```sh
bun install --frozen-lockfile
bun run validate
SITE_URL=https://ghalmas.dev bun run build
```

Upload the contents of `dist/` to a static host, or deploy to Cloudflare Workers using the included `wrangler.jsonc`:

```sh
bun run deploy
```

For Cloudflare dashboard builds, use `/` as the root directory, `bun run build` as the build command, and `bunx wrangler deploy` as the deploy command. Set `NODE_VERSION=22.23.4`, `BUN_VERSION=1.4.5`, and `SITE_URL=https://ghalmas.dev` in the environment variables.

The host must serve the site at the domain root and resolve directory requests to `index.html` so `/cv/` works. Hashed assets in `dist/_astro/` can be cached long-term; HTML should be revalidated.

### Live contact form

The live form submits messages to the same-origin `POST /api/contact` endpoint. The Cloudflare Worker handles delivery through Resend. A static host alone cannot deliver messages.

Set the Resend API key, a verified sender (`CONTACT_FROM`), and the recipient (`CONTACT_TO`) as Worker secrets. Enter each value at the prompt:

```sh
bunx wrangler secret put RESEND_API_KEY
bunx wrangler secret put CONTACT_FROM
bunx wrangler secret put CONTACT_TO
```

Both flags are required: `PUBLIC_CONTACT_MODE=live` enables submission in the browser at build time, and `CONTACT_MODE=live` enables delivery in the Worker at runtime.

```sh
PUBLIC_CONTACT_MODE=live bun run build
bunx wrangler deploy --var CONTACT_MODE:live
```

## Privacy

This repository is public. Do not commit personal email addresses, phone numbers, home addresses, résumé PDFs, or secrets. Keep the sender, recipient, and API key out of `PUBLIC_*` variables and client code.

Private PDFs, `.env*` files, and `*:Zone.Identifier` files are excluded from Git and blocked by pre-commit hooks and the dev server. Tests also scan source content for contact details and PDF references.

## License

No `LICENSE` file is included, so all rights are reserved. The code and content may not be reused or redistributed without permission from the owner. Third-party dependencies remain under their respective licenses.
