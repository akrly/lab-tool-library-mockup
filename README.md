# Workshop tool library

Prototype of a public tool library, built with [Starlight](https://starlight.astro.build/) and published on GitHub Pages. Rooms, tools and PDFs are examples.

- `tools/<tool>/`: one folder per tool, with `index.md`, photos and PDFs
- `rooms/03.md`: name and introduction of each room
- `src/content/docs/guide.md`: the guide for editors, also shown on the site
- `src/`: the site itself

A tool's `location` (like `03B07`) decides which room it is in.

## First-time setup

In **Settings → Pages**, set **Source** to **GitHub Actions**. If the first run failed before you did this, open **Actions**, choose the run and re-run it.

## Run it on your computer

Needs Node.js 22.23.4 or newer.

```sh
npm install
npm run dev
```
