// Prefix root-absolute internal URLs in the built HTML with the deployment
// base path (e.g. /mendelius-web) so the site works when served from a
// GitHub Pages project subpath. No-op when ASTRO_BASE is unset or '/'.
//
// Usage: ASTRO_BASE=/mendelius-web node scripts/postprocess-base.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const base = process.env.ASTRO_BASE || '/'
if (base === '/') {
  console.log('[postprocess-base] ASTRO_BASE is "/" — nothing to do')
  process.exit(0)
}
const prefix = base.replace(/^\/+|\/+$/g, '')
const distDir = join(process.cwd(), 'dist')

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (entry.name.endsWith('.html')) processHtml(full)
  }
}

function processHtml(file) {
  const html = readFileSync(file, 'utf8')
  // Rewrite href/src that are root-absolute (start with a single "/"),
  // skipping protocol-relative ("//...") and already-prefixed URLs.
  const escPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(\\b(?:href|src)="/)(?!/)(?!${escPrefix}/)([^"]*)`, 'g')
  const out = html.replace(re, `$1${prefix}/$2`)
  if (out !== html) {
    writeFileSync(file, out)
    console.log(`[postprocess-base] prefixed ${file.replace(distDir, 'dist')}`)
  }
}

walk(distDir)
console.log('[postprocess-base] done')
