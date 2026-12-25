import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Fields are checked in src/lib/library.mjs. These collections only render the markdown text.
export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
	tools: defineCollection({ loader: glob({ base: './tools', pattern: '*/index.md', generateId: ({ entry }) => entry.split('/')[0] }) }),
	rooms: defineCollection({ loader: glob({ base: './rooms', pattern: '*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') }) }),
};
