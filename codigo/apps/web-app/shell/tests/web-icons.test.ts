// Web app icons exported from the official app icon (ADR-0080; design-system/plataformas.md, 5.2).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { WEB_ICONS, WEB_ICONS_DIR } from '../../tooling/export-icons.mjs';
import { webManifest } from '../../tooling/web-icons-plugin.mjs';

const pngSize = (file: string) => {
  const png = readFileSync(path.join(WEB_ICONS_DIR, file));
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};

describe('Ícones do web-app (ADR-0080)', () => {
  it('exports the apple-touch-icon at 180 px and the manifest icons at 192 and 512 px', () => {
    expect(WEB_ICONS.map((i) => i.file)).toEqual(['apple-touch-icon.png', 'icon-192.png', 'icon-512.png']);
    for (const { file, size } of WEB_ICONS) {
      expect(existsSync(path.join(WEB_ICONS_DIR, file)), file).toBe(true);
      expect(pngSize(file), file).toEqual([size, size]);
    }
  });

  it('the manifest lists the maskable 192 and 512 icons under the base path', () => {
    const manifest = webManifest('/app/');
    expect(manifest.start_url).toBe('/app/');
    expect(manifest.icons).toEqual([
      { src: '/app/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
      { src: '/app/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ]);
  });
});
