# Mendelius

Static version of [mendelius.com](https://www.mendelius.com), built with [Astro](https://astro.build). Spanish, English, French and German.

## Commands

```bash
pnpm install
pnpm dev       # http://localhost:4321
pnpm build     # static site in dist/
pnpm preview   # serve dist/
```

## Where things live

| What | Where |
| --- | --- |
| Page texts (one Markdown file per page) | `src/content/pages/{es,en,fr,de}/` |
| Home of each language (tagline, button, video) | `src/content/home/{lang}.json` |
| Menus, interface texts, social links | `src/i18n.ts` |
| Header, footer, cookie notice… | `src/components/` |
| Styles | `src/styles/global.css` |
| Images and PDFs | `public/uploads/` |

### Pages and URLs

The file path is the URL. Spanish is the default language and has no prefix:

- `src/content/pages/es/juego/instrucciones.md` → `/juego/instrucciones/`
- `src/content/pages/en/game-rules.md` → `/en/game-rules/`

Each page has a `title` and a `translationKey`. Translations of the same page share the key, which is how the
language switcher and the menus find them. When a page has no translation, the switcher goes to that language's home.

### Content blocks

Pages are plain Markdown with a few HTML blocks for the original layout:

```html
<div class="cols cols-2">   <!-- also cols-3, cols-4 and cols-2-1 -->
<div>

Markdown of the first column

</div>
<div>

Markdown of the second column

</div>
</div>
```

Also available: `<div class="alert alert-success">`, `<div class="video"><iframe …></div>`, `<div class="gallery">`,
`<a class="button" href="…">`, `<a class="more-link" href="…">`, `<span class="dropcap">M</span>`,
`<img class="alignleft|alignright" …>` and `class="center"` on headings and paragraphs.

Links to other sites and to files in `/uploads/` (PDFs, images) open in a new tab on their own
(`scripts/external-links.mjs`), so plain Markdown links are enough.

## Deploying

Every push to `main` publishes the site on GitHub Pages (`.github/workflows/deploy.yml`), currently at
https://marcoocram.github.io/mendelius-web/. Because that address has a subpath, the workflow builds with
`BASE_PATH=/mendelius-web` and `scripts/base-path.mjs` prefixes every internal URL. Once a custom domain is set in
the repository's Pages settings, the subpath disappears and the site is built for the domain root on its own.

To try the subpath build locally: `BASE_PATH=/mendelius-web pnpm build`.

`dist/` can also be uploaded to any other static host. Notes:

- The old home URLs (`/en/home-en/`, `/fr/home-fr/`, `/de/home-du/`) redirect to `/en/`, `/fr/`, `/de/`.
- Old media URLs (`/wp-content/uploads/…`) now live in `/uploads/…`. `public/_redirects` redirects them on Netlify and
  Cloudflare Pages; on other hosts (nginx, Apache) add the equivalent rule.
- The "Jugar Online" pages were removed; their old URLs redirect to the game page of each language.
- Fonts (Open Sans, Rokkitt, Raleway) are downloaded from Google Fonts at build time and served from the site itself.
