// Reads and checks everything in /rooms and /tools.
// The location code decides which room a tool belongs to.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import { REPO, BRANCH } from './site.mjs';

const ROOT = process.cwd();
const IMAGE = /\.(jpe?g|png|webp|avif|gif|svg)$/i;
const LOCATION = /^(\d{2})(?:([A-Z])(\d{2}))?$/;
const natural = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

export const slugify = (s) =>
	s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa')
		.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** "01-front_view.jpg" becomes "Front view" */
export const labelFromFile = (file) => {
	const s = file.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim();
	return s ? s[0].toUpperCase() + s.slice(1) : file;
};

const listDir = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []);
const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');

function readFields(file, problem) {
	const raw = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/^\uFEFF/, '');
	const block = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
	if (!block) {
		problem(file, 'The fields at the top are missing. The file must start with a line of three dashes (---), then the fields, then another line of three dashes.');
		return null;
	}
	try {
		// Failsafe schema keeps every value as text. Otherwise 03 becomes 3 and 03E07 becomes 30000000.
		const data = yaml.load(block[1], { schema: yaml.FAILSAFE_SCHEMA });
		if (data && typeof data === 'object' && !Array.isArray(data)) return data;
		problem(file, 'The fields at the top could not be read. Write one per line, like "title: Router table".');
	} catch (e) {
		const line = e.mark ? ` near line ${e.mark.line + 2}` : '';
		problem(file, `The fields at the top could not be read${line}. If a value contains a colon, put it in quotes, like title: "Drill: small".`);
	}
	return null;
}

const text = (v) => (typeof v === 'string' ? v.trim() : '');

function load() {
	const problems = [];
	const problem = (file, message) => problems.push({ file, message });

	const rooms = [];
	for (const d of listDir(path.join(ROOT, 'rooms'))) {
		if (!d.isFile() || !d.name.endsWith('.md')) continue;
		const file = `rooms/${d.name}`;
		const no = d.name.slice(0, -3);
		if (!/^\d{2}$/.test(no)) {
			problem(file, 'Room files are named with two digits, like 03.md.');
			continue;
		}
		const data = readFields(file, problem);
		if (!data) continue;
		if (!text(data.title)) problem(file, 'The room needs a title.');
		rooms.push({ no, title: text(data.title), file });
	}
	rooms.sort((a, b) => a.no.localeCompare(b.no));

	const tools = [];
	const slugs = new Map();
	for (const d of listDir(path.join(ROOT, 'tools'))) {
		if (!d.isDirectory()) continue;
		const folder = d.name;
		const file = `tools/${folder}/index.md`;
		if (!fs.existsSync(path.join(ROOT, file))) {
			console.warn(`[library] tools/${folder} has no index.md, so it is not shown.`);
			continue;
		}
		const data = readFields(file, problem);
		if (!data) continue;

		const title = text(data.title);
		if (!title) problem(file, 'The tool needs a title.');

		const location = text(data.location).toUpperCase().replace(/\s+/g, '');
		const m = location.match(LOCATION);
		if (!location) problem(file, 'The tool needs a location, like 03B07 (or just 03 for a floor-standing machine).');
		else if (!m) problem(file, `The location "${location}" is not valid. Use two digits for the room, one letter for the shelf unit and two digits for the shelf, like 03B07. A floor-standing machine has only the room, like 03.`);
		else if (!rooms.some((r) => r.no === m[1])) problem(file, `The location "${location}" points to room ${m[1]}, which does not exist. Rooms: ${rooms.map((r) => r.no).join(', ')}.`);

		const slug = slugify(folder);
		if (!slug) problem(file, 'The folder name needs at least one letter or digit.');
		if (slugs.has(slug)) problem(file, `This folder gets the same web address as tools/${slugs.get(slug)}. Rename one of them.`);
		slugs.set(slug, folder);

		const links = [];
		if (data.links && !Array.isArray(data.links)) problem(file, 'Links must be a list. Copy the layout from the guide.');
		for (const l of Array.isArray(data.links) ? data.links : []) {
			const url = text(l?.url);
			if (!/^https?:\/\/\S+$/i.test(url)) problem(file, `The link "${text(l?.label) || url}" needs a full address that starts with https://`);
			else links.push({ label: text(l.label) || url, url });
		}

		const names = listDir(path.join(ROOT, 'tools', folder))
			.filter((f) => f.isFile() && !f.name.startsWith('.') && !f.name.toLowerCase().endsWith('.md'))
			.map((f) => f.name).sort(natural.compare);

		tools.push({
			folder, slug, title, location,
			room: m?.[1] ?? '', unit: m?.[2] ?? '', shelf: m?.[3] ?? '',
			brand: text(data.brand), model: text(data.model), category: text(data.category),
			links,
			photos: names.filter((n) => IMAGE.test(n)),
			files: names.filter((n) => !IMAGE.test(n)),
			editUrl: `https://github.com/${REPO}/edit/${BRANCH}/tools/${encodePath(folder)}/index.md`,
			uploadUrl: `https://github.com/${REPO}/upload/${BRANCH}/tools/${encodePath(folder)}`,
		});
	}
	tools.sort((a, b) => a.location.localeCompare(b.location) || natural.compare(a.title, b.title));

	if (problems.length) {
		if (process.env.GITHUB_ACTIONS) for (const p of problems) console.log(`::error file=${p.file}::${p.message}`);
		throw new Error(`\n\nThe site was not updated. Please fix:\n\n${problems.map((p) => `  ${p.file}\n    ${p.message}`).join('\n\n')}\n`);
	}
	return { rooms, tools };
}

let cache;
/** Cached for a build; read afresh each time in dev so edits show up. */
export const getLibrary = () => (process.env.NODE_ENV === 'production' ? (cache ??= load()) : load());

export function newToolUrl(room = '03') {
	const value = `---
title: New tool
location: ${room}A01
brand:
model:
category:
links:
  - label: Spare parts
    url: https://example.com
---

## Setup

Write about the tool here.
`;
	return `https://github.com/${REPO}/new/${BRANCH}?filename=${encodeURIComponent('tools/new-tool/index.md')}&value=${encodeURIComponent(value)}`;
}
