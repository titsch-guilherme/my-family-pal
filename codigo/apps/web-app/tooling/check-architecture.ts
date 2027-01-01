// Executable check of the web-app dependency rules (brief §3.3; web-app README).
// Runs through Vitest (`pnpm --filter @mfp/web-app-shell lint`), without ESLint because TypeScript 7 (native)
// does not offer yet the JS API typescript-eslint uses to analyze .ts/.tsx.
//
// Rules:
//  R1 a domain module does not import another domain module (neither `@mfp/web-app-*` nor a relative path outside its folder);
//  R2 `domain/` only imports `domain/` (no React, HTTP, adapters, packages; except JSON from `@mfp/contracts`) and does not use fetch/DOM/storage;
//  R3 `application/` only imports `domain/` and `application/`;
//  R4 `adapters/outbound/` does not import UI (`adapters/inbound/`) or `di/`;
//  R5 the shell does not import remotes statically (only through Module Federation at runtime);
//  R6 technical packages (`pacotes/web-*`, `pacotes/ui-web`) do not import domain modules;
//  R8 what a module keeps in memory for the page (a `let`, an empty Map, Set or list outside any function) is dropped by
//     `onFamilyForgotten` (`@mfp/web-runtime/device-storage`), or is in `NOT_OF_THE_FAMILY` with the reason: leaving the
//     family does not load the page again (ADR-0038, DIV-2772). The read cache (TanStack Query) the shell drops by itself;
//  R7 a remote's package.json does not depend on another `@mfp/web-app-*`; the shell's does not depend on any.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const CONTRACT_DATA = /^@mfp\/contracts\/.+\.json$/;

export interface SourceFile {
  /** POSIX path relative to the analyzed root, e.g. `modules/family/src/domain/family-member.ts`. */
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

/** Applies R1–R6 to files of `shell/src`, `modules/<id>/src` and (with the `pacotes/` prefix) technical packages. */
export function checkSources(files: readonly SourceFile[]): Violation[] {
  const violations: Violation[] = [];
  const add = (rule: string, file: string, detail: string) => violations.push({ rule, file, detail });

  for (const file of files) {
    const specs = extractImports(file.content);
    const dir = path.posix.dirname(file.path);
    const resolve = (spec: string) => path.posix.normalize(path.posix.join(dir, spec));
    const moduleMatch = /^modules\/([^/]+)\/src\/(?:([^/]+)\/(?:([^/]+)\/)?)?/.exec(file.path);

    if (file.path.startsWith('pacotes/')) {
      for (const spec of specs) if (spec.startsWith('@mfp/web-app-')) add('R6', file.path, `technical package imports ${spec}`);
      continue;
    }

    if (file.path.startsWith('shell/')) {
      for (const spec of specs) {
        if (spec.startsWith('@mfp/web-app-')) add('R5', file.path, `shell importa remote estaticamente: ${spec}`);
        if (spec.startsWith('.') && resolve(spec).startsWith('modules/')) add('R5', file.path, `shell importa ${spec}`);
      }
      continue;
    }

    if (!moduleMatch) continue;
    const [, moduleId, layer, sublayer] = moduleMatch;
    const moduleRoot = `modules/${moduleId}/`;
    const srcRoot = `${moduleRoot}src/`;

    for (const spec of specs) {
      const relative = spec.startsWith('.');
      const target = relative ? resolve(spec) : null;
      if (spec.startsWith('@mfp/web-app-')) add('R1', file.path, `imports another module: ${spec}`);
      if (target && !target.startsWith(moduleRoot)) add('R1', file.path, `path leaves the module: ${spec}`);

      if (layer === 'domain') {
        // Pure contract data (e.g. the legal versions JSON) is allowed: it carries no I/O or framework.
        if (!relative && !CONTRACT_DATA.test(spec)) add('R2', file.path, `domain importa pacote: ${spec}`);
        else if (target && !target.startsWith(`${srcRoot}domain/`)) add('R2', file.path, `domain importa fora de domain: ${spec}`);
      }
      if (layer === 'application') {
        if (!relative) add('R3', file.path, `application importa pacote: ${spec}`);
        else if (target && !target.startsWith(`${srcRoot}domain/`) && !target.startsWith(`${srcRoot}application/`)) {
          add('R3', file.path, `application importa fora de domain/application: ${spec}`);
        }
      }
      if (layer === 'adapters' && sublayer === 'outbound' && target) {
        if (target.startsWith(`${srcRoot}adapters/inbound/`) || target.startsWith(`${srcRoot}di/`)) {
          add('R4', file.path, `outbound adapter imports UI/DI: ${spec}`);
        }
      }
    }
    if (layer === 'domain' && DOMAIN_IO.test(stripComments(file.content))) add('R2', file.path, 'domain usa fetch/DOM/storage');
  }
  return violations;
}

/** R7: dependencies declared in the package.json files of the shell and the remotes. */
export function checkManifests(manifests: ReadonlyArray<{ readonly path: string; readonly json: { name?: string; dependencies?: object; devDependencies?: object } }>): Violation[] {
  const violations: Violation[] = [];
  for (const { path: file, json } of manifests) {
    const deps = Object.keys({ ...json.dependencies, ...json.devDependencies }).filter((d) => d.startsWith('@mfp/web-app-'));
    for (const dep of deps) violations.push({ rule: 'R7', file, detail: `${json.name ?? '?'} depende de ${dep}` });
  }
  return violations;
}

/** R8: what a module keeps in memory for the page and says nothing of the family. */
export const NOT_OF_THE_FAMILY: Readonly<Record<string, string>> = {
  'modules/family/src/adapters/inbound/ui/state.ts#expectedFamily': 'the family a command has just put the person in',
  'modules/family/src/adapters/inbound/ui/state.ts#lastFamily': 'which family it was, to notice another one',
  'modules/family/src/adapters/inbound/ui/state.ts#settlingUntil': 'until when the projection may be behind',
  'modules/goals/src/adapters/inbound/ui/format.ts#formats': 'number formats by language',
  'modules/workouts/src/adapters/inbound/ui/session-format.ts#formats': 'number formats by language',
  'modules/onboarding/src/adapters/inbound/ui/ModuleTour.tsx#opened': 'how many tours were opened',
  'modules/tasks/src/adapters/inbound/ui/use-timer.tsx#providers': 'who draws the timer, which the device store drops',
  'modules/workouts/src/adapters/inbound/leave-warning.ts#installed': 'the warning was installed',
  'modules/workouts/src/adapters/outbound/health-calls.ts#versionedPerClient': 'how many commands answered with a version',
  'modules/workouts/src/application/session-use-cases.ts#saving': 'changes on their way, until each one ends',
  'modules/workouts/src/application/session-use-cases.ts#queued': 'how many changes are on their way',
  'modules/workouts/src/application/session-use-cases.ts#queueListeners': 'who follows that count',
  'modules/workouts/src/application/session-use-cases.ts#resending': 'whose session waits for the connection, until nothing is held',
  'modules/workouts/src/application/session-use-cases.ts#resentListeners': 'the screens that follow what was held',
};

/** Code that only the local build and the tests have (ADR-0067). */
const LOCAL_ONLY = /\.local\.tsx?$|\/fake-[^/]+$/;
/** At the start of a line, so outside any function. A WeakMap goes away with its key, but the clients last as long as the page. */
const PAGE_MEMORY = /^(?:export )?(?:let (\w+)|const (\w+)(?:: .*?)? = (?:new (?:Map|Set|Array|WeakMap<(?:Query|Http)Client)\b.*\(\)|\[\]|\{\});?$)/gm;

/** R8 over whole modules: what drops a memory may be in another file of the module (`onFamilyForgotten(forgetX)`). */
export function checkPageMemory(files: readonly SourceFile[], allowed: Readonly<Record<string, string>> = NOT_OF_THE_FAMILY): Violation[] {
  const sources = files.filter(({ path: file }) => /^modules\/[^/]+\/src\//.test(file) && !LOCAL_ONLY.test(file)).map((file) => ({ ...file, content: stripComments(file.content) }));
  const moduleOf = (file: string) => file.split('/')[1];
  const violations: Violation[] = [];
  const used = new Set<string>();
  for (const { path: file, content } of sources) {
    const registered = sources.filter((other) => moduleOf(other.path) === moduleOf(file)).flatMap((other) => [...other.content.matchAll(/\bonFamilyForgotten\((\w+)\)/g)].map((match) => match[1]!));
    const dropping = [
      ...[...content.matchAll(/\bonFamilyForgotten\(\(\) *=>.*$/gm)].map((match) => match[0]),
      ...registered.map((name) => new RegExp(`^(?:export )?(?:function|const) ${name}\\b(?:.*;$|[\\s\\S]*?^\\})`, 'm').exec(content)?.[0] ?? ''),
    ].join('\n');
    for (const match of content.matchAll(PAGE_MEMORY)) {
      const name = (match[1] ?? match[2])!;
      const key = `${file}#${name}`;
      if (allowed[key]) used.add(key);
      else if (!new RegExp(`\\b${name}\\b`).test(dropping)) violations.push({ rule: 'R8', file, detail: `${name} stays in memory when the family is left: drop it with onFamilyForgotten` });
    }
  }
  for (const key of Object.keys(allowed)) if (!used.has(key)) violations.push({ rule: 'R8', file: key, detail: 'in NOT_OF_THE_FAMILY without need' });
  return violations;
}

const SOURCE_EXT = /\.(ts|tsx|mts|js|mjs)$/;

function walk(root: string, dir: string, out: SourceFile[], prefix: string) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist') continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(root, full, out, prefix);
    else if (SOURCE_EXT.test(entry)) {
      out.push({ path: prefix + path.relative(root, full).split(path.sep).join('/'), content: readFileSync(full, 'utf8') });
    }
  }
}

/** Reads `shell/src`, `modules/*\/src` (root = codigo/apps/web-app) and the web technical packages (root = codigo/pacotes). */
export function collectSources(webAppDir: string, pacotesDir: string): SourceFile[] {
  const files: SourceFile[] = [];
  walk(webAppDir, path.join(webAppDir, 'shell', 'src'), files, '');
  for (const id of listModuleDirs(webAppDir)) walk(webAppDir, path.join(webAppDir, 'modules', id, 'src'), files, '');
  for (const pkg of readdirSync(pacotesDir)) {
    if (!pkg.startsWith('web-') && pkg !== 'ui-web') continue;
    const src = path.join(pacotesDir, pkg, 'src');
    try {
      statSync(src);
    } catch {
      continue;
    }
    walk(pacotesDir, src, files, 'pacotes/');
  }
  return files;
}

/**
 * A folder is a module once it has a package.json. The text catalog writes `texts.generated.ts` of a module when its
 * requirements are closed, before the module's code exists.
 */
export function listModuleDirs(webAppDir: string): string[] {
  const modulesDir = path.join(webAppDir, 'modules');
  return readdirSync(modulesDir).filter((d) => existsSync(path.join(modulesDir, d, 'package.json'))).sort();
}

export function collectManifests(webAppDir: string) {
  const read = (p: string) => ({ path: path.relative(webAppDir, p), json: JSON.parse(readFileSync(p, 'utf8')) as Record<string, never> });
  return [
    read(path.join(webAppDir, 'shell', 'package.json')),
    ...listModuleDirs(webAppDir).map((id) => read(path.join(webAppDir, 'modules', id, 'package.json'))),
  ];
}
