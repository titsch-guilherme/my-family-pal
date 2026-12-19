// Emits the web app icons and the web manifest next to index.html (ADR-0080; design-system/plataformas.md, 5.2).
// The PNGs come from export-icons.mjs; the template links them when the shell passes `webIcons`.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WEB_ICONS, WEB_ICONS_DIR } from './export-icons.mjs';

const PLUGIN = 'WebIconsPlugin';
export const WEB_MANIFEST = 'manifest.webmanifest';

/** The manifest: the same name and colors as the app icon; the 192 and 512 icons are maskable. */
export function webManifest(basePath) {
  return {
    name: 'My Family Pal',
    short_name: 'My Family Pal',
    start_url: basePath,
    scope: basePath,
    background_color: '#F8F5EE',
    theme_color: '#F8F5EE',
    icons: WEB_ICONS.filter(({ size }) => size !== 180).map(({ file, size }) => ({
      src: `${basePath}${file}`,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose: 'any maskable',
    })),
  };
}

export class WebIconsPlugin {
  /** @param {{ basePath: string }} options */
  constructor(options) {
    this.options = options;
  }

  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap(PLUGIN, (compilation) => {
      compilation.hooks.processAssets.tap({ name: PLUGIN, stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL }, () => {
        for (const { file } of WEB_ICONS) {
          const source = path.join(WEB_ICONS_DIR, file);
          compilation.fileDependencies.add(source);
          compilation.emitAsset(file, new sources.RawSource(readFileSync(source)));
        }
        compilation.emitAsset(WEB_MANIFEST, new sources.RawSource(JSON.stringify(webManifest(this.options.basePath), null, 2)));
      });
    });
  }
}
