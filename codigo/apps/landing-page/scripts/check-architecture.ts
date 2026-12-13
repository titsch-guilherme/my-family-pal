// Executable check of the landing-page dependency rules (same style as apps/web-app/tooling/check-architecture.ts).
// Runs through Vitest (`pnpm --filter @mfp/landing-page lint`).
//
//  L1 a module (`marketing`, `invite-fallback`) does not import another module nor leave its own folder (except through packages);
//  L2 `domain/` only imports `domain/` (no React, HTTP, packages; exception: JSON data from `@mfp/contracts`) and does not use fetch/DOM/storage;
//  L3 `application/` only imports `domain/` and `application/`;
//  L4 `adapters/outbound/` does not import UI (`adapters/inbound/`) or `di/`;
//  L5 modules do not import `app/` or the entry points (the dependency goes from `app/` to the modules);
//  L6 `marketing` does no networking (no `@mfp/web-networking`, no fetch); it is static content;
//  L7 the landing has no session: no `@mfp/web-auth` and `@mfp/web-runtime` (JS weight and surface, ADR-0023);
//  L8 no third-party scripts: no `<script src="http...">` in index.html and no analytics package imported;
//     GA4 only comes in through @mfp/web-consent, injected after acceptance (RF-LND-COOKIES-003).

import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

export interface SourceFile {
  /** POSIX path relative to the app root, e.g. `src/modules/invite-fallback/domain/invite-token.ts`. */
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
const ANALYTICS = /^(@?(?:segment|mixpanel|amplitude|posthog|react-ga|@?google-analytics|gtag|@sentry|@datadog|hotjar)\b)/;

export function checkSources(files: readonly SourceFile[]): Violation[] {
  const violations: Violation[] = [];
  const add = (rule: string, file: string, detail: string) => violations.push({ rule, file, detail });

  for (const file of files) {
    const specs = extractImports(file.content);
    const dir = path.posix.dirname(file.path);
    const resolve = (spec: string) => path.posix.normalize(path.posix.join(dir, spec));

    for (const spec of specs) {
      if (spec === '@mfp/web-auth' || spec.startsWith('@mfp/web-auth/') || spec === '@mfp/web-runtime' || spec.startsWith('@mfp/web-runtime/')) {
        add('L7', file.path, `landing without session: imports ${spec}`);
      }
      if (ANALYTICS.test(spec)) add('L8', file.path, `analytics/terceiros: ${spec}`);
    }

    const match = /^src\/modules\/([^/]+)\/(?:([^/]+)\/(?:([^/]+)\/)?)?/.exec(file.path);
    if (!match) continue;
    const [, moduleId, layer, sublayer] = match;
    const moduleRoot = `src/modules/${moduleId}/`;

    for (const spec of specs) {
      const relative = spec.startsWith('.');
      const target = relative ? resolve(spec) : null;
      if (target && !target.startsWith(moduleRoot)) {
        add(target.startsWith('src/app/') || target.startsWith('src/entry') ? 'L5' : 'L1', file.path, `path leaves the module: ${spec}`);
      }
      if (layer === 'domain') {
        if (!relative && !/^@mfp\/contracts\/.+\.json$/.test(spec)) add('L2', file.path, `domain importa pacote: ${spec}`);
        else if (target && !target.startsWith(`${moduleRoot}domain/`)) add('L2', file.path, `domain importa fora de domain: ${spec}`);
      }
      if (layer === 'application') {
        if (!relative) add('L3', file.path, `application importa pacote: ${spec}`);
        else if (target && !target.startsWith(`${moduleRoot}domain/`) && !target.startsWith(`${moduleRoot}application/`)) {
          add('L3', file.path, `application importa fora de domain/application: ${spec}`);
        }
      }
      if (layer === 'adapters' && sublayer === 'outbound' && target) {
        if (target.startsWith(`${moduleRoot}adapters/inbound/`) || target.startsWith(`${moduleRoot}di/`)) {
          add('L4', file.path, `outbound adapter imports UI/DI: ${spec}`);
        }
      }
      if (moduleId === 'marketing' && spec.startsWith('@mfp/web-networking')) add('L6', file.path, `marketing faz rede: ${spec}`);
    }
    if (layer === 'domain' && DOMAIN_IO.test(stripComments(file.content))) add('L2', file.path, 'domain usa fetch/DOM/storage');
    if (moduleId === 'marketing' && /\bfetch\s*\(/.test(stripComments(file.content))) add('L6', file.path, 'marketing usa fetch');
  }
  return violations;
}

/** L8: index.html must not load scripts from another origin. */
export function checkHtml(html: string, file = 'index.html'): Violation[] {
  return [...html.matchAll(/<script[^>]+src=["'](https?:)?\/\/[^"']+["']/gi)].map((m) => ({
    rule: 'L8',
    file,
    detail: `script externo: ${m[0]}`,
  }));
}

const SOURCE_EXT = /\.(ts|tsx|mts|js|mjs)$/;

function walk(root: string, dir: string, out: SourceFile[]) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist' || entry === 'dist-ssr') continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(root, full, out);
    else if (SOURCE_EXT.test(entry)) out.push({ path: path.relative(root, full).split(path.sep).join('/'), content: readFileSync(full, 'utf8') });
  }
}

export function collectSources(appDir: string): SourceFile[] {
  const files: SourceFile[] = [];
  walk(appDir, path.join(appDir, 'src'), files);
  return files;
}

export function listModuleDirs(appDir: string): string[] {
  const modulesDir = path.join(appDir, 'src', 'modules');
  return readdirSync(modulesDir).filter((d) => statSync(path.join(modulesDir, d)).isDirectory()).sort();
}
