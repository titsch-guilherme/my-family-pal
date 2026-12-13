// Static prerendering (runs after `vite build` and `vite build --ssr`): generates one HTML per route in dist/.
// Choice (app README): our own script over Vite's SSR build, instead of React Router in framework mode;
// there are few static routes (each page in en-US and pt-BR), the result is verifiable in a build test and there is no second routing/loader layer.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildHead, buildRobots, buildSitemap, DEFAULT_SITE_ORIGIN, injectIntoTemplate, outputFile } from './seo.ts';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const origin = process.env['SITE_ORIGIN'] ?? DEFAULT_SITE_ORIGIN;

const server = (await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)) as typeof import('../src/entry-server.tsx');
const template = readFileSync(path.join(dist, 'index.html'), 'utf8');

for (const page of server.PAGES) {
  const html = injectIntoTemplate(template, buildHead(page, origin), server.renderPage(page), page.locale);
  const file = path.join(dist, outputFile(page.prerender, page.locale));
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log(`prerender ${page.prerender ?? '(404)'} -> ${path.relative(root, file)}`);
}

writeFileSync(path.join(dist, 'sitemap.xml'), buildSitemap(server.PAGES, origin));
writeFileSync(path.join(dist, 'robots.txt'), buildRobots(origin));
rmSync(ssrDir, { recursive: true, force: true });
