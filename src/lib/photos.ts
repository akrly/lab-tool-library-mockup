import type { ImageMetadata } from 'astro';

const all = import.meta.glob<{ default: ImageMetadata }>(
	'/tools/*/*.{jpg,jpeg,png,webp,avif,gif,svg,JPG,JPEG,PNG,WEBP,AVIF,GIF,SVG}',
	{ eager: true },
);
const byPath = new Map(Object.entries(all).map(([k, v]) => [k.normalize('NFC'), v.default]));

export const photo = (folder: string, file: string) => byPath.get(`/tools/${folder}/${file}`.normalize('NFC'));
