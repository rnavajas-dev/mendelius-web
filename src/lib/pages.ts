import { getCollection, type CollectionEntry } from 'astro:content';
import { homeUrl, langs, type Lang } from '../i18n';

export type Page = CollectionEntry<'pages'>;

export const pages = await getCollection('pages');

export const langOf = (page: Page) => page.id.split('/')[0] as Lang;

/** es/juego/instrucciones -> /juego/instrucciones/, en/game-rules -> /en/game-rules/ */
export function urlOf(page: Page) {
  const [lang, ...path] = page.id.split('/');
  return `${homeUrl(lang as Lang)}${path.join('/')}/`;
}

export const findPage = (lang: Lang, key: string) =>
  pages.find((page) => langOf(page) === lang && page.data.translationKey === key);

/** URL of a page in the given language, or that language's home if it is not translated. */
export function urlFor(lang: Lang, key: string) {
  const page = key === 'home' ? undefined : findPage(lang, key);
  return page ? urlOf(page) : homeUrl(lang);
}

/** URLs of the existing translations of a page (`home` for the home pages). */
export function translationsOf(key: string) {
  const urls: Partial<Record<Lang, string>> = {};
  for (const lang of langs) {
    if (key === 'home') urls[lang] = homeUrl(lang);
    else {
      const page = findPage(lang, key);
      if (page) urls[lang] = urlOf(page);
    }
  }
  return urls;
}

/** Parent pages following the folder structure: es/juego/instrucciones -> [es/juego]. */
export function ancestorsOf(page: Page) {
  const parts = page.id.split('/');
  const ancestors: Page[] = [];
  for (let i = 2; i < parts.length; i++) {
    const parent = pages.find((p) => p.id === parts.slice(0, i).join('/'));
    if (parent) ancestors.push(parent);
  }
  return ancestors;
}
