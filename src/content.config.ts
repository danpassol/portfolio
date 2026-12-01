import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const blogCollection = defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
	// Type-check frontmatter using a schema
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		heroImage: z.string().optional(),
        tags: z.array(z.string()).optional(),
        youtubeId: z.string().optional(),
        audioUrl: z.string().optional(),
        isVideo: z.boolean().optional().default(false),
        noindex: z.boolean().optional().default(false),
        nofollow: z.boolean().optional().default(false),
        newsletter: z.string().nullish(),
	}),
});

const portfolioCollection = defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
    schema: z.object({
        title: z.string(),
        description: z.string(),
        pubDate: z.coerce.date(),
        heroImage: z.string(),
        tags: z.array(z.string()),
        link: z.string().optional(),
        noindex: z.boolean().optional().default(false),
        nofollow: z.boolean().optional().default(false),
        newsletter: z.string().nullish(),
    }),
});

// Una carpeta por idioma (es/, en/); si falta la traducción se usa la otra
const certificationsCollection = defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/certifications" }),
    schema: z.object({
        title: z.string(),
        issuer: z.string(),
        date: z.coerce.date(),
        badge: z.string(),
        url: z.string().url().optional(),
        description: z.string().optional(),
    }),
});

// Privacidad y aviso legal: es/<doc>.md y en/<doc>.md, servidos en /<lang>/<doc>/
const legalCollection = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/legal" }),
    schema: z.object({
        title: z.string(),
        description: z.string(),
        updated: z.coerce.date(),
    }),
});

export const collections = {
	'blog': blogCollection,
    'portfolio': portfolioCollection,
    'certifications': certificationsCollection,
    'legal': legalCollection,
};