// Exports the web app icons from the official app icon (ADR-0080; design-system/plataformas.md, 5.2):
// apple-touch-icon 180 px and the manifest icons 192 and 512 px, maskable (the blocks fill 78% of the grid, inside
// the 80% safe zone). Run after the icon changes: node codigo/apps/web-app/tooling/export-icons.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const TOOLING_DIR = path.dirname(fileURLToPath(import.meta.url));
const LOGO_DIR = path.resolve(TOOLING_DIR, '../../../../05-design/marca/logotipo');
export const WEB_ICONS_DIR = path.join(LOGO_DIR, 'web');
export const WEB_ICONS = [
  { file: 'apple-touch-icon.png', size: 180 },
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
];

async function main() {
  const require = createRequire(path.resolve(TOOLING_DIR, '../shell/package.json'));
  const { chromium } = require(process.env.PW ?? 'playwright');
  const svg = readFileSync(path.join(LOGO_DIR, 'icone-app.svg'), 'utf8');
  const browser = await chromium.launch();
  try {
    for (const { file, size } of WEB_ICONS) {
      const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
      const sized = svg.replace('<svg ', `<svg width="${size}" height="${size}" `);
      await page.setContent(`<html><body style="margin:0">${sized}</body></html>`);
      await page.screenshot({ path: path.join(WEB_ICONS_DIR, file), clip: { x: 0, y: 0, width: size, height: size } });
      await page.close();
      console.log(`${file} ${size}x${size}`);
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
