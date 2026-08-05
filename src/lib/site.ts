export const LOCALES = ['es', 'en', 'fr', 'de'] as const
export type Locale = (typeof LOCALES)[number]

export const LANG_NAMES: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
}

export const LANG_CODES: Record<Locale, string> = {
  es: 'ES',
  en: 'EN',
  fr: 'FR',
  de: 'DE',
}

export const SITE_URL = 'https://www.mendelius.com'

export const SITE_NAME = 'Mendelius'

export const BESTIARY_URL = 'https://www.flickr.com/photos/118718979@N03/'

export const BESTIARY_NAMES: Record<Locale, string> = {
  es: 'Bestiario',
  en: 'Bestiary',
  fr: 'Bestiaire',
  de: 'Bestiarium',
}

export const SOCIAL_LINKS = [
  { name: 'Twitter', url: 'https://twitter.com/_Mendelius' },
  { name: 'Facebook', url: 'https://www.facebook.com/mendelius' },
]

/** Canonical route for a content entry. ES pages stay flat; others get a locale prefix. */
export function routeFor(locale: Locale, slug: string): string {
  if (!slug) return locale === 'es' ? '/' : `/${locale}/`
  if (locale === 'es') return slug ? `/${slug}/` : '/'
  return `/${locale}/${slug}/`
}
