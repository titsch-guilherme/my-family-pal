// Pré-renderização estática (roda após `vite build` e `vite build --ssr`): gera um HTML por rota em dist/.
// Escolha (README do app): script próprio sobre o build SSR do Vite, em vez de React Router em modo framework —
// são poucas rotas estáticas (cada página em en-US e pt-BR), o resultado é verificável em um teste de build e não há segunda camada de roteamento/loader.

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
