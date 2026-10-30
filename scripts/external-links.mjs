// @ts-check
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Opens external links (other sites) and files of the site (/uploads/: PDFs, images…) in a new tab, Markdown content
 * included, since Markdown cannot set `target`. Links that already have a target are left as they are.
 *
 * @returns {import('astro').AstroIntegration}
 */
export default function externalLinks() {
  return {
    name: 'external-links',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith('.html'));
        let count = 0;
        for (const file of files) {
          const path = join(root, file);
          const text = await readFile(path, 'utf8');
          const updated = text.replace(/<a\s[^>]*>/g, (tag) => {
            const href = tag.match(/\shref=["']([^"']*)["']/)?.[1] ?? '';
            if (/\starget=/.test(tag) || !/^(?:https?:)?\/\/|^(?:\/[^/"']+)?\/uploads\//.test(href)) return tag;
            count++;
            return tag.replace(/^<a\s/, '<a target="_blank" rel="noopener" ');
          });
          if (updated !== text) await writeFile(path, updated);
        }
        logger.info(`${count} links set to open in a new tab`);
      },
    },
  };
}
