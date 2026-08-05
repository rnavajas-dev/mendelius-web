# Mendelius Web

Static website for [Mendelius](https://www.mendelius.com), the educational card game to learn Mendelian genetics. Migrated from WordPress to a static site built with [Astro](https://astro.build).

## Features

- **4 languages**: Spanish, English, French and German. All content lives in Markdown under `src/content/{es,en,fr,de}`.
- **Clean routes**: Spanish pages use flat URLs (`/juego/instrucciones/`) and the other languages are prefixed (`/en/game-rules/`, `/fr/regle-du-jeu/`, `/de/spielanleitung/`). Locale home pages live at `/`, `/en/`, `/fr/` and `/de/`.
- **Localized links**: the language switcher (`ES/EN/FR/DE`) links the same page in each language, with `hreflang` and canonical tags.
- **Web game**: the game app is mirrored under `public/game/` and served at `/game/` (reserved for the host, outside the content pages).
- **Bestiary & social**: the Bestiary links to the Flickr album; social links (Twitter/Facebook) live in the footer.

## Project structure

```text
/
├── public/
│   ├── assets/          # images, PDFs and resources downloaded from WP
│   └── game/            # web game app
├── scripts/
│   └── extract.mjs      # extracts pages and assets from WordPress to Markdown
├── src/
│   ├── content/         # `pages` collection (Markdown per language)
│   ├── layouts/
│   │   └── Base.astro   # header, menu, language switcher, footer, SEO
│   ├── lib/
│   │   └── site.ts      # locales, routes, social links, Bestiary
│   ├── pages/
│   │   └── [...slug].astro  # static generation of every route
│   └── styles/
│       └── global.css
└── package.json
```

## Commands

| Command                       | Action                                    |
| :---------------------------- | :---------------------------------------- |
| `npm install`                 | Install dependencies                      |
| `npm run dev`                 | Start the local dev server at `localhost:4321` |
| `npm run build`               | Build the static site to `./dist/`        |
| `npm run preview`             | Preview the production build locally      |
| `npm run astro ...`           | Astro CLI                                 |
| `node scripts/extract.mjs`    | Re-extract content and assets from WordPress |

## Deployment

Automatic deployment to GitHub Pages via the workflow in `.github/workflows/deploy.yml` (triggered on `push` to `main`). The site is published under the `www.mendelius.com` domain (`CNAME` file), with absolute URLs defined in `astro.config.mjs` and `src/lib/site.ts`.
