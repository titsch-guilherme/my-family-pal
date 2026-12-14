// Third-party license list of one web-app build (RF-IDF-SOBRE-004, RN-IDF-SOBRE-005, ADR-0068 item 5).
//
// After the compilation, walks every module that went into the bundle, finds the package.json of each package under
// node_modules and emits `third-party-licenses.json` next to the build output: name, version, SPDX id, full license
// text (with the copyright notice the license file carries) and website. Workspace packages (@mfp/*) are the product
// and stay out. The build fails when a bundled package has no license id or no license text: nobody keeps the list
// by hand. About the app (family remote) merges the shell's list with each remote's.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LICENSES_ASSET = 'third-party-licenses.json';
/** Versioned texts for packages whose npm tarball ships no LICENSE file. */
export const LICENSE_TEXTS_INDEX = path.join(path.dirname(fileURLToPath(import.meta.url)), 'license-texts', 'index.json');
const PLUGIN = 'MfpLicensesPlugin';
const LICENSE_FILE = /^(licen[cs]e|copying)([.-].*)?$/i;

/** Nearest package.json with a name above a module file inside node_modules; null for workspace code. */
function packageRootOf(file, cache) {
  if (!file || !file.includes(`${path.sep}node_modules${path.sep}`)) return null;
  let dir = path.dirname(file);
  const seen = [];
  while (dir.includes(`${path.sep}node_modules`)) {
    if (cache.has(dir)) {
      const hit = cache.get(dir);
      for (const d of seen) cache.set(d, hit);
      return hit;
    }
    seen.push(dir);
    const manifest = path.join(dir, 'package.json');
    if (existsSync(manifest)) {
      const pkg = JSON.parse(readFileSync(manifest, 'utf8'));
      if (pkg.name && pkg.version) {
        const hit = { dir, pkg };
        for (const d of seen) cache.set(d, hit);
        return hit;
      }
    }
    dir = path.dirname(dir);
  }
  return null;
}

const spdxOf = (pkg) =>
  typeof pkg.license === 'string' ? pkg.license : pkg.license?.type ?? (Array.isArray(pkg.licenses) ? pkg.licenses.map((l) => l.type ?? l).join(' OR ') : '');

function licenseTextOf(dir) {
  const file = readdirSync(dir).find((f) => LICENSE_FILE.test(f));
  return file ? readFileSync(path.join(dir, file), 'utf8').trim() : '';
}

const websiteOf = (pkg) => {
  if (pkg.homepage) return String(pkg.homepage);
  const repo = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url;
  return repo ? String(repo).replace(/^git\+/, '').replace(/\.git$/, '') : undefined;
};

/** Every resource path of a module, including the modules folded into a concatenated one. */
function* resourcesOf(module) {
  if (module.resource) yield module.resource.split('?')[0];
  if (module.rootModule) yield* resourcesOf(module.rootModule);
  if (module.modules) for (const inner of module.modules) yield* resourcesOf(inner);
}

/** Entries of the versioned list of bundled assets (fonts, icons), with their license text read from disk. */
export function bundledAssets(listFile) {
  const list = JSON.parse(readFileSync(listFile, 'utf8'));
  return list.assets.map(({ textFile, ...asset }) => ({ ...asset, text: readFileSync(path.resolve(path.dirname(listFile), textFile), 'utf8').trim() }));
}

/** Package name → license text, from the versioned index (the tarball has no LICENSE file). */
export function licenseTexts(indexFile = LICENSE_TEXTS_INDEX) {
  if (!existsSync(indexFile)) return {};
  const { texts } = JSON.parse(readFileSync(indexFile, 'utf8'));
  return Object.fromEntries(Object.entries(texts).map(([name, { file }]) => [name, readFileSync(path.resolve(path.dirname(indexFile), file), 'utf8').trim()]));
}

/** Packages of one compilation, sorted by name (case-insensitive) and version. Throws when a license is missing. */
export function collectLicenses(modules, { exclude = /^@mfp\//, extra = [], texts = {} } = {}) {
  const cache = new Map();
  const byKey = new Map();
  const missing = [];
  for (const module of modules) {
    for (const resource of resourcesOf(module)) {
      const root = packageRootOf(resource, cache);
      if (!root || exclude.test(root.pkg.name)) continue;
      const key = `${root.pkg.name}@${root.pkg.version}`;
      if (byKey.has(key)) continue;
      const spdx = spdxOf(root.pkg);
      const text = licenseTextOf(root.dir) || texts[root.pkg.name] || '';
      if (!spdx || !text) missing.push(`${key} (${!spdx ? 'no license id in package.json' : 'no LICENSE file'})`);
      byKey.set(key, { name: root.pkg.name, version: root.pkg.version, spdx, text, website: websiteOf(root.pkg) });
    }
  }
  if (missing.length) throw new Error(`${PLUGIN}: bundled packages without an identified license (RN-IDF-SOBRE-005): ${missing.join(', ')}`);
  for (const asset of extra) byKey.set(`${asset.name}@${asset.version}`, asset);
  return [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) || a.version.localeCompare(b.version));
}

export class LicensesPlugin {
  /** @param {{ bundledAssetsFile?: string }} [options] the shell passes the list of bundled fonts and icons. */
  constructor(options = {}) {
    this.options = options;
  }

  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap(PLUGIN, (compilation) => {
      compilation.hooks.processAssets.tap({ name: PLUGIN, stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL }, () => {
        try {
          const extra = this.options.bundledAssetsFile ? bundledAssets(this.options.bundledAssetsFile) : [];
          const packages = collectLicenses(compilation.modules, { extra, texts: licenseTexts() });
          const json = JSON.stringify({ generatedBy: PLUGIN, build: compilation.outputOptions.uniqueName, packages });
          compilation.emitAsset(LICENSES_ASSET, new sources.RawSource(json));
        } catch (error) {
          compilation.errors.push(new compiler.webpack.WebpackError(error.message));
        }
      });
    });
  }
}
