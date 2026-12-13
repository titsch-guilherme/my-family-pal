// Executable check of the web-admin-app dependency rules (brief §3.3; 09-modulos-e-camadas).
// Runs through Vitest (`pnpm --filter @mfp/web-admin-app lint`), without ESLint because TypeScript 7 (native)
// does not offer yet the JS API typescript-eslint uses.
//
// DEBT: this file is an adaptation of codigo/apps/web-app/tooling/check-architecture.ts (layout
// `src/modules/<id>/` instead of `modules/<id>/src/`). Extract the common core (extractImports, layers) into
// a shared tooling package when there is a third consumer.
//
// Rules (paths relative to the app root, e.g. `src/modules/users-families/domain/x.ts`):
//  R1 a module does not import another module nor leave its folder (src/app included): only technical `@mfp/*` packages and libs;
//  R2 `domain/` only imports `domain/` (no React, HTTP, adapters, packages) and does not use fetch/DOM/storage;
//  R3 `application/` only imports `domain/` and `application/`;
//  R4 `adapters/outbound/` does not import UI (`adapters/inbound/`) or `di/`;
//  R5 `src/app` only imports modules through the public `index.ts` (`../modules/<id>/index.ts`).

import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

export interface SourceFile {
  readonly path: string;
  readonly content: string;
}

export interface Violation {
  readonly rule: string;
  readonly file: string;
  readonly detail: string;
}

const IMPORT_PATTERNS = [
  /\bimport\s+(?:type\s+)?[^'"]*?\bfrom\s*['"]([^'"]+)['"]/g,
  /\bexport\s+(?:type\s+)?[^'"]*?\bfrom\s*['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  /\bimport\s+['"]([^'"]+)['"]/g,
  /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
];

const stripComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

export function extractImports(content: string): string[] {
  const code = stripComments(content);
  const found = new Set<string>();
  for (const pattern of IMPORT_PATTERNS) for (const match of code.matchAll(pattern)) if (match[1]) found.add(match[1]);
  return [...found];
}

const DOMAIN_IO = /\b(fetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|document\.|window\.)/;

export function checkSources(files: readonly SourceFile[]): Violation[] {
  const violations: Violation[] = [];
  const add = (rule: string, file: string, detail: string) => violations.push({ rule, file, detail });

  for (const file of files) {
    const specs = extractImports(file.content);
    const dir = path.posix.dirname(file.path);
    const resolve = (spec: string) => path.posix.normalize(path.posix.join(dir, spec));

    if (file.path.startsWith('src/app/')) {
      for (const spec of specs) {
        if (!spec.startsWith('.')) continue;
        const target = resolve(spec);
        if (target.startsWith('src/modules/') && !/^src\/modules\/[^/]+\/index\.ts$/.test(target)) {
          add('R5', file.path, `app imports module internals: ${spec}`);
        }
      }
      continue;
    }

    const moduleMatch = /^src\/modules\/([^/]+)\/(?:([^/]+)\/(?:([^/]+)\/)?)?/.exec(file.path);
    if (!moduleMatch) continue;
    const [, moduleId, layer, sublayer] = moduleMatch;
    const moduleRoot = `src/modules/${moduleId}/`;

    for (const spec of specs) {
      const relative = spec.startsWith('.');
      const target = relative ? resolve(spec) : null;
      if (target && !target.startsWith(moduleRoot)) add('R1', file.path, `path leaves the module: ${spec}`);

      if (layer === 'domain') {
        if (!relative) add('R2', file.path, `domain importa pacote: ${spec}`);
        else if (target && !target.startsWith(`${moduleRoot}domain/`)) add('R2', file.path, `domain importa fora de domain: ${spec}`);
      }
      if (layer === 'application') {
        if (!relative) add('R3', file.path, `application importa pacote: ${spec}`);
        else if (target && !target.startsWith(`${moduleRoot}domain/`) && !target.startsWith(`${moduleRoot}application/`)) {
          add('R3', file.path, `application importa fora de domain/application: ${spec}`);
        }
      }
      if (layer === 'adapters' && sublayer === 'outbound' && target) {
        if (target.startsWith(`${moduleRoot}adapters/inbound/`) || target.startsWith(`${moduleRoot}di/`)) {
          add('R4', file.path, `outbound adapter imports UI/DI: ${spec}`);
        }
      }
    }
    if (layer === 'domain' && DOMAIN_IO.test(stripComments(file.content))) add('R2', file.path, 'domain usa fetch/DOM/storage');
  }
  return violations;
}

const SOURCE_EXT = /\.(ts|tsx|mts|js|mjs)$/;

function walk(root: string, dir: string, out: SourceFile[]) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist') continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(root, full, out);
    else if (SOURCE_EXT.test(entry)) out.push({ path: path.relative(root, full).split(path.sep).join('/'), content: readFileSync(full, 'utf8') });
  }
}

/** Reads `src/**` (root = codigo/apps/web-admin-app). */
export function collectSources(appDir: string): SourceFile[] {
  const files: SourceFile[] = [];
  walk(appDir, path.join(appDir, 'src'), files);
  return files;
}

export function listModuleDirs(appDir: string): string[] {
  const modulesDir = path.join(appDir, 'src', 'modules');
  return readdirSync(modulesDir).filter((d) => statSync(path.join(modulesDir, d)).isDirectory()).sort();
}
