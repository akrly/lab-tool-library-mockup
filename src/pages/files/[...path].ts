// Serves each tool's PDFs and other files under their own names.
import fs from 'node:fs';
import type { APIRoute } from 'astro';
import { getLibrary } from '../../lib/library.mjs';

export const getStaticPaths = () =>
	getLibrary().tools.flatMap((t) =>
		t.files.map((f) => ({ params: { path: `${t.slug}/${f}` }, props: { source: `tools/${t.folder}/${f}` } })),
	);

export const GET: APIRoute = ({ props }) => new Response(new Uint8Array(fs.readFileSync(props.source)));
