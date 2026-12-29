// Injects the server-rendered pages into the built HTML files, then writes
// Cloudflare's caching rules for the files in dist/assets/.
// Runs after `vite build` and `vite build --ssr src/entry-server.jsx`.
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const serverDir = `${root}dist-server`;

const server = await import(pathToFileURL(`${serverDir}/entry-server.js`).href);

// Each built page and the function that renders it.
const pages = [
  { file: 'dist/index.html', render: server.render },
  { file: 'dist/batin/index.html', render: server.renderWriteup },
  { file: 'dist/404.html', render: server.renderNotFound },
];

const marker = '<div id="root"></div>';
for (const page of pages) {
  const path = `${root}${page.file}`;
  const template = await readFile(path, 'utf8');
  if (!template.includes(marker)) {
    throw new Error(`prerender: ${marker} not found in ${page.file}`);
  }
  const html = template.replace(marker, `<div id="root">${page.render()}</div>`);
  await writeFile(path, html);
  console.log(`prerender: wrote ${(html.length / 1024).toFixed(1)} kB to ${page.file}`);
}

await rm(serverDir, { recursive: true, force: true });

// Lets browsers keep the files in dist/assets/ for a year without asking again.
// Their names contain a hash of their content, so a changed file gets a new name.
// This lists every file instead of using one /assets/* rule because that rule
// also matches files that don't exist. Cloudflare would then tell browsers to
// keep the 404 page for a year, for example when a visitor asks for a new file
// halfway through a deploy.
const maxRules = 100; // Cloudflare's limit for one _headers file
const entries = await readdir(`${root}dist/assets`, { withFileTypes: true });
const assets = entries.filter((entry) => entry.isFile()).map((entry) => entry.name).sort();
const listed = assets.slice(0, maxRules);
if (assets.length > maxRules) {
  console.warn(
    `prerender: WARNING: dist/assets/ has ${assets.length} files, but Cloudflare reads only ${maxRules} rules from _headers. ` +
      `Browsers will re-check these on every visit: ${assets.slice(maxRules).join(', ')}`,
  );
}
const rules = listed.map(
  (name) => `/assets/${name}\n  Cache-Control: public, max-age=31536000, immutable\n`,
);
await writeFile(`${root}dist/_headers`, rules.join(''));
console.log(`prerender: wrote ${rules.length} caching rules to dist/_headers`);
