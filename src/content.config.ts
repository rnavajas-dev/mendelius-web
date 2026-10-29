import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per page, grouped by language folder (es, en, fr, de).
// The folder path is the URL: es/juego/instrucciones.md -> /juego/instrucciones/
//                             en/game-rules.md          -> /en/game-rules/
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    // Shared by the translations of the same page; used by the language switcher and the menu.
    translationKey: z.string(),
    description: z.string().optional(),
  }),
});

// Home page of each language: es.json, en.json, fr.json, de.json
const home = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/home' }),
  schema: z.object({
    title: z.string(),
    text: z.string(),
    button: z.string(),
    buttonKey: z.string(), // translationKey of the page the button links to
    video: z.string(), // YouTube video id
    // Optional second button, e.g. the association page (Spanish only)
    extraButton: z.string().optional(),
    extraButtonKey: z.string().optional(),
  }),
});

export const collections = { pages, home };
