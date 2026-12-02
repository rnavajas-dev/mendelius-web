// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import basePath from './scripts/base-path.mjs';
import externalLinks from './scripts/external-links.mjs';

export default defineConfig({
  site: 'https://rnavajas-dev.github.io/mendelius-web/',
  trailingSlash: 'always',

  // externalLinks opens other sites and /uploads/ files in a new tab.
  // Set BASE_PATH (e.g. /mendelius-web) to publish under a subpath such as GitHub Pages without a custom domain.
  integrations: [externalLinks(), basePath()],

  i18n: {
    locales: ['es', 'en', 'fr', 'de'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },

  // Old WordPress home URLs of each language now live at /en/, /fr/ and /de/.
  redirects: {
    '/en/home-en/': '/en/',
    '/fr/home-fr/': '/fr/',
    '/de/home-du/': '/de/',
    // The online game pages were removed
    '/juego/jugar-online/': '/juego/',
    '/en/play-online/': '/en/game/',
    '/fr/jouez-en-ligne/': '/fr/jeu/',
    '/de/online-spielen/': '/de/spiel/',
  },

  // Same Google Fonts as the original theme, downloaded at build time and self-hosted.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Open Sans',
      cssVariable: '--font-body',
      weights: [400, 600, 700],
      styles: ['normal', 'italic'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Rokkitt',
      cssVariable: '--font-heading',
      weights: [400, 700],
      fallbacks: ['serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Raleway',
      cssVariable: '--font-ui',
      weights: [400, 600],
      fallbacks: ['sans-serif'],
    },
  ],
});
