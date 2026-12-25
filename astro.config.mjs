import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { SITE, BASE } from './src/lib/site.mjs';
import { getLibrary } from './src/lib/library.mjs';

const { rooms, tools } = getLibrary();

export default defineConfig({
	site: SITE,
	base: BASE,
	trailingSlash: 'always',
	integrations: [
		starlight({
			title: 'Workshop tool library',
			description: 'Find a tool by room, name or shelf code.',
			customCss: ['./src/styles/library.css'],
			pagination: false,
			sidebar: [
				...rooms.map((r) => ({
					label: `${r.no} ${r.title}`,
					collapsed: true,
					items: [
						{ label: 'All tools in this room', link: `/rooms/${r.no}/` },
						...tools.filter((t) => t.room === r.no).map((t) => ({ label: t.title, link: `/tools/${t.slug}/` })),
					],
				})),
				{ label: 'Help', items: [{ label: 'Add and edit tools', link: '/guide/' }] },
			],
		}),
	],
});
