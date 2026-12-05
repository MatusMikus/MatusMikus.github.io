import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			// Drafts are visible in `npm run dev` but left out of the built site and RSS feed.
			draft: z.boolean().default(false),
			// Posts sharing the same series name get previous/next links, ordered by part.
			series: z
				.object({
					name: z.string(),
					part: z.number().int().positive(),
				})
				.optional(),
		}),
});

export const collections = { blog };
