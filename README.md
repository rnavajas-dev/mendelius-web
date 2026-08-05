# Mendelius Web

Sitio web estático de [Mendelius](https://www.mendelius.com), el juego educativo de naipes para aprender Genética mendeliana. Migrado de WordPress a un sitio estático generado con [Astro](https://astro.build).

## Características

- **4 idiomas**: español, inglés, francés y alemán. Contenido íntegro en Markdown dentro de `src/content/{es,en,fr,de}`.
- **Rutas limpias**: las páginas en español usan URLs planas (`/juego/instrucciones/`) y las de los demás idiomas llevan prefijo (`/en/game-rules/`, `/fr/regle-du-jeu/`, `/de/spielanleitung/`). Las homes de idioma viven en `/`, `/en/`, `/fr/` y `/de/`.
- **Enlaces localizados**: el selector de idioma (`ES/EN/FR/DE`) enlaza la misma página en cada idioma, con `hreflang` y canonical.
- **Juego web**: la app del juego está espejada en `public/game/` y se sirve en `/game/` (reservado para el host, al margen de las páginas de contenido).
- **Bestiario y redes**: el Bestiario enlaza al álbum de Flickr; las redes (Twitter/Facebook) están en el footer.

## Estructura

```text
/
├── public/
│   ├── assets/          # imágenes, PDFs y recursos descargados de WP
│   └── game/            # app web del juego
├── scripts/
│   └── extract.mjs      # extrae páginas y assets desde WordPress a Markdown
├── src/
│   ├── content/         # colección `pages` (Markdown por idioma)
│   ├── layouts/
│   │   └── Base.astro   # header, menú, selector de idioma, footer, SEO
│   ├── lib/
│   │   └── site.ts      # locales, rutas, enlaces sociales, Bestiario
│   ├── pages/
│   │   └── [...slug].astro  # generación estática de todas las rutas
│   └── styles/
│       └── global.css
└── package.json
```

## Comandos

| Comando                   | Acción                                       |
| :------------------------ | :------------------------------------------- |
| `npm install`             | Instala dependencias                         |
| `npm run dev`             | Servidor local en `localhost:4321`           |
| `npm run build`           | Genera el sitio estático en `./dist/`        |
| `npm run preview`         | Previsualiza el build local                  |
| `npm run astro ...`       | CLI de Astro                                 |
| `node scripts/extract.mjs`| Re-extrae contenido y assets desde WordPress |

## Despliegue

Deploy automático a GitHub Pages mediante el workflow de `.github/workflows/deploy.yml` (disparado en `push` a `main`). El sitio se publica bajo el dominio `www.mendelius.com` (fichero `CNAME`), con las rutas absolutas definidas en `astro.config.mjs` y `src/lib/site.ts`.
