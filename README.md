# ghalmas.dev

**Portfolio and CV of Ghalmas Shanditya Putra Agung — Senior Backend Engineer based in Jakarta, Indonesia.**

[Live Site](https://ghalmas.dev) · [CV](https://ghalmas.dev/cv/) · [LinkedIn](https://www.linkedin.com/in/ghalmas-shanditya-putra-agung/) · [GitHub](https://github.com/ghalmasshandityaaa)

![Astro 7](https://img.shields.io/badge/Astro-7-BC52F2?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square)
![Bun](https://img.shields.io/badge/Bun-1.4.5-000000?style=flat-square)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square)

An interactive portfolio that presents professional experience through scroll-driven SVG illustrations, paired with a clean, print-ready CV. Built with Astro 7 and strict TypeScript, the site ships as static HTML, CSS, and JavaScript — with no server, database, or client-side UI framework.

## Highlights

- **Narrative home page** — An opening wire sculpture, five role-based chapters with custom SVG plates and expandable engineering notes, and a continuous red thread connecting the story from hero to footer.
- **Interactive case study** — The Phillip Sekuritas chapter compares a .NET and Rust pricing engine through a candlestick chart, showing how far each implementation gets by minute four.
- **Morphing Scope illustration** — A single line drawing represents Backend APIs, Cloud infrastructure, and DevOps & CI/CD, changing shape with scroll or radio selection.
- **Print-ready CV** — A dedicated `/cv/` page contains the full work history and education, with a print stylesheet for saving as PDF.
- **Progressive and accessible** — Content remains readable without JavaScript, controls use native elements, keyboard focus is visible, and motion respects `prefers-reduced-motion`.
- **Performance-focused** — SVG frames are pre-rendered at build time, the variable font is self-hosted, scroll listeners are passive, and repaints are batched to one per animation frame.
- **Maintainable codebase** — Feature-based modules, pure geometry functions, strict type checking, unit tests, linting, formatting, and Git hooks.

## Tech Stack

| Category   | Tools                                                              |
| ---------- | ------------------------------------------------------------------ |
| Framework  | Astro 7                                                            |
| Language   | TypeScript (`astro/tsconfigs/strictest`)                           |
| Styling    | Vanilla CSS, container queries, `:has()`, scroll-driven animations |
| Runtime    | Bun 1.4.5, Node.js `>=22.23.4`                                     |
| Quality    | ESLint, Prettier, `astro check`, `bun:test`, Lefthook              |
| Deployment | Cloudflare Workers static assets                                   |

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
| `bun run deploy`       | Deploy `dist/` with Wrangler                           |

## Environment

Only one environment variable is used, and only at build time:

| Variable   | Default               | Purpose                                |
| ---------- | --------------------- | -------------------------------------- |
| `SITE_URL` | `https://ghalmas.dev` | Origin for canonical URLs and `og:url` |

```sh
SITE_URL=https://example.com bun run build
```

An empty value also falls back to the default.

## Project Structure

```text
.
├── config/            # Build and dev-server configuration
├── public/            # Static icons and assets copied to dist/
├── src/
│   ├── features/      # Self-contained feature modules
│   │   ├── career/     # Work history data
│   │   ├── contact/    # Footer and profile links
│   │   ├── cv/         # CV page, education, print controls
│   │   ├── hero/       # Introduction, local time, scroll cue
│   │   ├── journey/    # Chapters and scroll-driven SVG plates
│   │   ├── layout/     # Head, SEO, Open Graph, skip link
│   │   ├── navigation/ # Header and Work menu
│   │   ├── overture/   # Interactive opening illustration
│   │   └── scope/      # Morphing focus-area illustration
│   ├── layouts/       # Shared page layout
│   ├── pages/         # / and /cv/ routes
│   └── shared/        # Reusable DOM, math, SVG, and style utilities
├── tests/             # Unit tests
├── astro.config.ts
├── wrangler.jsonc     # Cloudflare Workers static assets config
└── package.json
```

## Architecture

- **Feature-based modules.** Each feature owns its components, browser scripts, pure logic, data, and styles. Code shared by multiple features lives in `src/shared`.
- **Deterministic SVG illustrations.** Pure TypeScript functions compute every path. The same functions run during the build to pre-render SVG frames in the HTML and in the browser to update them on scroll.
- **Shared career data.** A single career dataset powers the home page, CV, and Work menu. Geometry stays separate from DOM code, and content stays separate from markup.
- **Static output.** The build produces plain files in `dist/` with root-relative links (`/`, `/cv/`), designed to be served at a domain root.

## Editing Content

- **Work experience:** edit files in `src/features/career/data/`.
- **Education:** edit `src/features/cv/data/education.ts`.
- **Profile links:** edit `src/features/contact/data/profile-links.ts`.

Some copy is intentionally kept next to its component, such as the hero introduction, chapter captions, and CV summary. After editing content, run `bun run validate` and check desktop, mobile, and print views in the browser.

## Testing and Quality

`bun run validate` is the main quality gate. It checks formatting, linting, types, and unit tests.

Unit tests cover career data and ordering, privacy checks, continuous thread geometry between illustration plates, the market chart and transition logic, Overture and Scope geometry, and shared utilities. There is no automated browser or visual test suite, so layout and animation changes should be verified manually.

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

Upload the contents of `dist/` to any static host, or deploy to Cloudflare Workers using the included `wrangler.jsonc`:

```sh
bun run build
bun run deploy
```

For Cloudflare dashboard builds, use `/` as the root directory, `bun run build` as the build command, and `bunx wrangler deploy` as the deploy command. Set `NODE_VERSION=22.23.4`, `BUN_VERSION=1.4.5`, and `SITE_URL=https://ghalmas.dev` in the environment variables.

The host must serve the site at the domain root and resolve directory requests to `index.html` so `/cv/` works. Hashed assets in `dist/_astro/` can be cached long-term; HTML should be revalidated.

## Privacy

This repository is public. Do not commit personal email addresses, phone numbers, home addresses, or résumé PDFs. Public contact is limited to LinkedIn and GitHub.

Private PDFs, `.env*` files, and `*:Zone.Identifier` files are excluded from Git and blocked by pre-commit hooks and the dev server. Tests also scan source content for contact details and PDF references.

## License

No `LICENSE` file is included, so all rights are reserved. The code and content may not be reused or redistributed without permission from the owner. Third-party dependencies remain under their respective licenses.
