// On GitHub the repo name is filled in by itself, so a renamed or copied repo keeps working.
export const REPO = process.env.GITHUB_REPOSITORY || 'akrly/lab-tool-library-mockup';
export const BRANCH = 'main';
const [owner, name] = REPO.split('/');
export const SITE = `https://${owner.toLowerCase()}.github.io`;
export const BASE = name.toLowerCase() === `${owner.toLowerCase()}.github.io` ? '/' : `/${name}`;
/** Internal link with the base path in front. */
export const href = (p) => `${BASE.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;
