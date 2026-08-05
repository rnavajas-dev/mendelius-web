import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content' }),
  schema: z.object({
    title: z.string(),
    locale: z.enum(['es', 'en', 'fr', 'de']),
    slug: z.string(),
    key: z.string(),
    menu: z.string().optional(),
    parent: z.string().optional(),
    order: z.number().optional(),
    description: z.string().optional(),
    hideTitle: z.boolean().optional(),
  }),
})

export const collections = { pages }
