// @ts-check
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Lets the site live under a subpath (e.g. https://marcoocram.github.io/mendelius-web/) by prefixing every
 * root-relative URL of the built HTML and CSS, Markdown content included. Enabled by the BASE_PATH environment
 * variable; without it (the site at the domain root) the build is left untouched.
 *
 * @returns {import('astro').AstroIntegration}
 */
export default function basePath(base = process.env.BASE_PATH) {
  return {
    name: 'base-path',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const prefix = (base ?? '').replace(/\/+$/, '');
        if (!prefix) return;

        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).filter((file) => /\.(html|css)$/.test(file));
        for (const file of files) {
          const path = join(root, file);
          const text = await readFile(path, 'utf8');
          const prefixed = text
            .replace(/(\s(?:href|src|action)=["'])\/(?!\/)/g, `$1${prefix}/`)
            .replace(/(url\(\s*["']?)\/(?!\/)/g, `$1${prefix}/`)
            .replace(/(http-equiv="refresh" content="\d+;\s*url=)\/(?!\/)/g, `$1${prefix}/`);
          if (prefixed !== text) await writeFile(path, prefixed);
        }
        logger.info(`URLs prefixed with ${prefix} in ${files.length} files`);
      },
    },
  };
}
