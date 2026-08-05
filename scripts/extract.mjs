import TurndownService from 'turndown'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const SITE = 'https://www.mendelius.com'

const LOCALES = ['es', 'en', 'fr', 'de']

// key -> [es, en, fr, de] slugs ('' = not available in that language)
const PAGE_KEYS = {
  home: ['', 'home-en', 'home-fr', 'home-du'],
  game: ['juego', 'game', 'jeu', 'spiel'],
  theory: ['juego/fundamento-teorico-del-juego', 'theoretical-framework', 'fondement-theorique-du-jeu', 'hintergrundwissen-zum-spiel'],
  rules: ['juego/instrucciones', 'game-rules', 'regle-du-jeu', 'spielanleitung'],
  downloads: ['juego/descargas', 'downloads', 'telechargements', 'herunterladen'],
  online: ['juego/jugar-online', 'play-online', 'jouez-en-ligne', 'online-spielen'],
  shop: ['tienda', 'shop', 'boutique', 'shop-du'],
  thanks: ['tienda/compra-realizada', 'your-purchase-is-successful', 'achat-effectue'],
  media: ['multimedia', 'media', 'multimedia-2', 'multimedia-du'],
  contact: ['contacto', 'contact', 'contact-3', 'kontakt'],
  'legal-cookies': ['politica-de-cookies', '', '', ''],
  'legal-info': ['mas-informacion-sobre-las-cookies', '', '', ''],
  asociacion: ['asociacion', '', '', ''],
}

const KEY_BY_SLUG = {}
for (const [key, slugs] of Object.entries(PAGE_KEYS)) {
  slugs.forEach((s, i) => {
    if (s) KEY_BY_SLUG[`${LOCALES[i]}:${s}`] = key
  })
}

// menu assignment
const MENU = {
  game: ['juego', 'game', 'jeu', 'spiel'],
  shop: ['tienda', 'shop', 'boutique', 'shop-du'],
  media: ['multimedia', 'media', 'multimedia-2', 'multimedia-du'],
  contact: ['contacto', 'contact', 'contact-3', 'kontakt'],
  thanks: ['tienda/compra-realizada', 'your-purchase-is-successful', 'achat-effectue'],
  legal: ['politica-de-cookies', 'mas-informacion-sobre-las-cookies'],
  asociacion: ['asociacion'],
}
const GAME_SUB = [
  ['juego/fundamento-teorico-del-juego', 'theoretical-framework', 'fondement-theorique-du-jeu', 'hintergrundwissen-zum-spiel'],
  ['juego/instrucciones', 'game-rules', 'regle-du-jeu', 'spielanleitung'],
  ['juego/descargas', 'downloads', 'telechargements', 'herunterladen'],
  ['juego/jugar-online', 'play-online', 'jouez-en-ligne', 'online-spielen'],
]

const HIDE_TITLE = new Set(['asociacion', 'politica-de-cookies', 'mas-informacion-sobre-las-cookies'])

const MAILTO = {
  es: `<p class="contact-cta"><strong>¿Tienes alguna duda?</strong> Escríbenos a <a href="mailto:rnavajas@ugr.es">rnavajas@ugr.es</a>.</p>`,
  en: `<p class="contact-cta"><strong>Any questions?</strong> Write to us at <a href="mailto:rnavajas@ugr.es">rnavajas@ugr.es</a>.</p>`,
  fr: `<p class="contact-cta"><strong>Une question&nbsp;?</strong> Écrivez-nous à <a href="mailto:rnavajas@ugr.es">rnavajas@ugr.es</a>.</p>`,
  de: `<p class="contact-cta"><strong>Fragen?</strong> Schreib uns an <a href="mailto:rnavajas@ugr.es">rnavajas@ugr.es</a>.</p>`,
}

const HOMES = {
  es: {
    title: 'Mendelius | Juego de naipes para aprender Genética mendeliana',
    tagline: '¿Qué es Mendelius?',
    text: 'Mendelius es un juego educativo de naipes que te enseñará las bases genéticas de la herencia pasando un rato divertido en compañía de otros jugadores. Toma su nombre de los Mendelius, unos seres imaginarios cuyos caracteres presentan herencia mendeliana, y se complementa con un blog divulgativo sobre Genética y un Bestiario que recopila fotografías relacionadas con esta temática.',
    cta: 'Descubre Mendelius',
    ctaUrl: '/juego/instrucciones/',
    video: '9xSYvj8KTq4',
  },
  en: {
    title: 'Mendelius | A card game to learn Mendelian genetics',
    tagline: 'What is Mendelius?',
    text: 'Mendelius is a didactic card game that will teach you the genetic basis of inheritance while having a fun time playing with your friends. It is named after the Mendelius, imaginary beings whose traits have Mendelian inheritance. It is also complemented with an educational blog on Genetics and a Bestiary that compiles photographs related to this subject.',
    cta: 'Discover Mendelius',
    ctaUrl: '/en/game-rules/',
    video: 'ocwfNJAqF-c',
  },
  fr: {
    title: 'Mendelius | Un jeu de cartes pour apprendre la génétique mendélienne',
    tagline: 'Qu’est-ce que Mendelius ?',
    text: 'Mendelius est un jeu de cartes éducatif pour apprendre les bases génétiques de l’héritage en vous amusant en compagnie d’autres joueurs. Le jeu tire son nom des Mendelius, des êtres imaginaires dont les personnages ont un héritage mendélien et il est complété par un blog informatif sur la génétique et un Bestiaire qui rassemble des photographies liées à ce sujet.',
    cta: 'Découvrir Mendelius',
    ctaUrl: '/fr/fondement-theorique-du-jeu/',
    video: 'NFIHlDTvq00',
  },
  de: {
    title: 'Mendelius | Ein Kartenspiel zum Erlernen der Mendelschen Genetik',
    tagline: 'Was ist Mendelius?',
    text: 'Das Lernkartenspiel Mendelius vermittelt dir und mehreren Mitspielern auf unterhaltsame Weise die Grundlagen der genetischen Vererbungslehre. Der Name Mendelius bezieht sich einerseits auf die imaginären Wesen, deren Merkmale sich nach den Mendelschen Regeln vererben, und andererseits auf einen Blog über Genetik sowie ein Bestiarium, in dem zum Thema passende Fotografien zusammengestellt sind.',
    cta: 'Entdecke Mendelius',
    ctaUrl: '/de/spielanleitung/',
    video: 'S4zM_-EtlDQ',
  },
}

const EXTRA_ASSETS = [
  'https://www.mendelius.com/wp-content/uploads/2016/04/encabezado32.png',
  'https://www.mendelius.com/wp-content/uploads/Mendelius05-bg.png',
  'https://www.mendelius.com/wp-content/uploads/2020/05/google_play_logo.png',
]

// ---------- helpers ----------

function derive(page) {
  const url = new URL(page.link)
  let p = url.pathname.replace(/\/+$/, '')
  let slug = p.slice(1)
  let locale = 'es'
  for (const slugs of Object.values(PAGE_KEYS)) {
    const idx = slugs.indexOf(slug)
    if (idx !== -1) {
      locale = LOCALES[idx]
      break
    }
  }
  if (p === '') slug = ''
  return { locale, slug, p }
}

function yamlStr(v) {
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  return `"${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}

function stripTags(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function makeTurndown() {
  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' })
  td.addRule('iframe', {
    filter: 'iframe',
    replacement: (_content, node) => {
      const src = node.getAttribute('src') || ''
      const m = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/) || src.match(/youtu\.be\/([\w-]+)/) || src.match(/[?&]v=([\w-]+)/)
      if (m) {
        return `\n\n<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="YouTube video player" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>\n\n`
      }
      return `\n\n${node.outerHTML}\n\n`
    },
  })
  td.remove(['script', 'style', 'form'])
  return td
}

function preprocess(html) {
  let c = html
  // unwrap the very first h1 (the layout provides the page title)
  c = c.replace(/^\s*<h1[^>]*>/, '').replace('</h1>', '')
  // any other stray h1 is demoted to h2
  c = c.replace(/<h1([^>]*)>/g, '<h2$1>').replace(/<\/h1>/g, '</h2>')
  // drop empty paragraphs
  c = c.replace(/<p[^>]*>\s*(?:&nbsp;)?\s*<\/p>/gi, '')
  // replace contact form shortcode with a mailto callout
  c = c.replace(/\[contact-form-7[^\]]*\]/gi, '{{MAILTO}}')
  return c
}

function postprocess(md) {
  let m = md
  // simplify lightbox links that point to the same image
  m = m.replace(/\[!\[([^\]]*)\]\(([^)]+)\)\]\(\2\)/g, '![$1]($2)')
  // rebuild the WooCommerce-style thumbnail gallery (stray empty link + thumb lightboxes)
  m = m.replace(/\[\]\([^)]*\)[ \t\u00a0]*(\[!\[[^\]]*\]\([^)]*150x150[^)]*\)\]\([^)]+\)[ \t\u00a0]*)+/g, (block) => {
    if (!block.includes('150x150')) return block
    const imgs = [...block.matchAll(/\[!\[([^\]]*)\]\(([^)]+?)\)\]\(([^)]+)\)/g)]
    if (!imgs.length) return block
    const seen = new Set()
    return imgs
      .map(([, alt, thumb, full]) => {
        if (seen.has(full)) return null
        seen.add(full)
        return `[![${alt}](${thumb})](${full})`
      })
      .filter(Boolean)
      .join(' ')
  })
  // rewrite absolute asset urls (only those hosted on mendelius.com)
  m = m.replace(/https?:\/\/(?:www\.)?mendelius\.com\/wp-content\/uploads\/[^)\s"' ]+/g, (u) => {
    const mapped = ASSET_MAP[u]
    if (mapped) return mapped
    const name = decodeURIComponent(u.split('/').pop().split('?')[0])
    return `/assets/${name}`
  })
  // normalize the internal root (avoid absolute links to the old domain)
  m = m.replace(/https?:\/\/www\.mendelius\.com/gi, '')
  m = m.replace(/https?:\/\/mendelius\.com/gi, '')
  // clean up whitespace
  m = m.replace(/[ \t]+\n/g, '\n')
  m = m.replace(/^[ \t\u00a0]+/gm, '')
  m = m.replace(/\n{3,}/g, '\n\n')
  return m.trim() + '\n'
}

function frontmatter(fields) {
  const lines = ['---']
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue
    if (Array.isArray(v)) lines.push(`${k}: [${v.map(yamlStr).join(', ')}]`)
    else lines.push(`${k}: ${yamlStr(v)}`)
  }
  lines.push('---', '')
  return lines.join('\n')
}

function homeMarkdown(locale) {
  const h = HOMES[locale]
  const slug = locale === 'es' ? '' : `home-${locale}`
  const body = [
    `<section class="home-hero"><img src="/assets/Mendelius05-bg.png" alt="Mendelius" width="1200" height="500" /></section>`,
    ``,
    `<section class="tagline">`,
    `<h2>${h.tagline}</h2>`,
    `<p>${h.text}</p>`,
    `<a class="button" href="${h.ctaUrl}">${h.cta}</a>`,
    `</section>`,
    ``,
    `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${h.video}" title="Mendelius" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`,
  ].join('\n')

  const fields = {
    title: locale === 'es' ? 'Inicio' : { en: 'Home', fr: 'Accueil', de: 'Start' }[locale],
    locale,
    slug,
    key: 'home',
    menu: 'home',
    hideTitle: true,
    description: stripTags(h.text),
    order: 0,
  }
  return frontmatter(fields) + body + '\n'
}

// rewrite flat internal links that point to ES-only slugs into the current locale's equivalent
function localizeLinks(md, locale) {
  return md.replace(/\]\((\/[a-z0-9_/-]+)(\/?)([ "#]*[)]*#?[^)]*)\)/g, (_all, path, _slash, rest) => {
    const slug = path.slice(1)
    const key = KEY_BY_SLUG[`es:${slug}`]
    if (!key) return _all
    const local = PAGE_KEYS[key][LOCALES.indexOf(locale)]
    if (!local || local === slug) return _all
    const prefix = locale === 'es' ? '' : `/${locale}`
    return `](${prefix}/${local}/${rest})`
  })
}

// ensure internal links carry a trailing slash (canonical route form)
function normalizeLinks(md) {
  return md.replace(/(\[[^\]]*\]\()(\/[^\s)]*?)([)#" ]|$)/g, (_m, pre, url, end) => {
    if (url.startsWith('/assets/') || url.startsWith('/game/') || url === '/') return _m
    const anchorAt = url.indexOf('#')
    const base = anchorAt >= 0 ? url.slice(0, anchorAt) : url
    const anchor = anchorAt >= 0 ? url.slice(anchorAt) : ''
    if (base.endsWith('/')) return _m
    return `${pre}${base}/${anchor}${end}`
  })
}

// ---------- asset map ----------

const ASSET_MAP = {}
const seenNames = new Set()

function registerAsset(url) {
  try {
    const name = decodeURIComponent(url.split('/').pop().split('?')[0])
    if (!name) return null
    let final = name
    let i = 1
    while (seenNames.has(final)) {
      final = `${i}-${name}`
      i++
    }
    seenNames.add(final)
    ASSET_MAP[url] = `/assets/${final}`
    return url
  } catch {
    return null
  }
}

async function downloadAsset(url) {
  const dest = path.join(ROOT, 'public', ASSET_MAP[url])
  try {
    const res = await fetch(url)
    if (!res.ok) {
      console.log('  [skip]', res.status, url)
      return
    }
    const buf = Buffer.from(await res.arrayBuffer())
    await mkdir(path.dirname(dest), { recursive: true })
    await writeFile(dest, buf)
    console.log('  [ok]', url, '->', ASSET_MAP[url], `(${buf.length} bytes)`)
  } catch (e) {
    console.log('  [err]', url, e.message)
  }
}

// ---------- main ----------

async function getPages() {
  const all = []
  let page = 1
  for (;;) {
    const res = await fetch(`${SITE}/wp-json/wp/v2/pages?per_page=100&page=${page}`)
    if (!res.ok) break
    const data = await res.json()
    if (!data.length) break
    all.push(...data)
    page++
  }
  return all
}

const td = makeTurndown()

// register all assets first (from content + extras) so we can rewrite links
async function collectAssets() {
  const pages = await getPages()
  const seen = new Set()
  for (const pg of pages) {
    const html = pg.content?.rendered || ''
    const re = /https?:\/\/[^)\s"'<>]+?\/wp-content\/uploads\/[^)\s"'<>]+/g
    for (const m of html.matchAll(re)) {
      const u = m[0]
      if (!seen.has(u)) {
        seen.add(u)
        registerAsset(u)
      }
    }
  }
  for (const u of EXTRA_ASSETS) {
    if (!seen.has(u)) {
      seen.add(u)
      registerAsset(u)
    }
  }
}

async function main() {
  await collectAssets()
  console.log(`Registered ${Object.keys(ASSET_MAP).length} assets`)
  await Promise.all(Object.keys(ASSET_MAP).map((u) => downloadAsset(u)))

  const pages = await getPages()
  const written = []

  for (const pg of pages) {
    const { locale, slug } = derive(pg)
    const raw = pg.content?.rendered || ''
    if (!raw.trim()) continue // home pages are hand-built

    let html = preprocess(raw)
    const key = KEY_BY_SLUG[`${locale}:${slug}`] || ''
    let menu = 'none'
    for (const [m, slugs] of Object.entries(MENU)) {
      if (slugs.includes(slug)) {
        menu = m
        break
      }
    }
    let parent = ''
    let order = 0
    if (menu === 'none' || menu === 'game') {
      GAME_SUB.forEach((g, idx) => {
        if (g.includes(slug)) {
          parent = 'game'
          order = idx + 1
          menu = 'game-sub'
        }
      })
    }

    if (key === 'contact') {
      if (html.includes('{{MAILTO}}')) html = html.replaceAll('{{MAILTO}}', MAILTO[locale])
      else html += MAILTO[locale]
    } else {
      html = html.replaceAll('{{MAILTO}}', MAILTO[locale])
    }

    const md = normalizeLinks(localizeLinks(postprocess(td.turndown(html)), locale))
    const fields = {
      title: pg.title?.rendered || slug,
      locale,
      slug,
      key,
      menu,
      parent,
      order,
      description: stripTags(raw).slice(0, 160),
      hideTitle: HIDE_TITLE.has(key) ? true : undefined,
    }
    if (locale === 'es') fields.description = stripTags(raw).slice(0, 160)

    const relPath = slug ? `${slug}.md` : 'index.md'
    const dest = path.join(ROOT, 'src', 'content', locale, relPath)
    await mkdir(path.dirname(dest), { recursive: true })
    await writeFile(dest, frontmatter(fields) + md)
    written.push(`${locale} :: ${relPath} (${md.length} chars)`)
  }

  // home pages
  for (const locale of LOCALES) {
    const dest = path.join(ROOT, 'src', 'content', locale, locale === 'es' ? 'index.md' : `home-${locale}.md`)
    await mkdir(path.dirname(dest), { recursive: true })
    await writeFile(dest, homeMarkdown(locale))
    written.push(`${locale} :: home (custom)`)
  }

  console.log(written.join('\n'))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
