#!/usr/bin/env node
// Fails when an E2E journey stops being a black box (ADR-0066, estratégia de testes §2.7, rule 1): no mock variant, no
// `mfp.*` launch argument, no network interception, no forged identity, no simulated adapter, no fixed credential.
// Usage: node scripts/check-black-box.mjs [folder ...]   (default: the black-box journeys, subflows and scripts)
// Same rules as codigo/e2e-web/scripts/check-black-box.mjs. While the migration lasts (ADR-0066, Transição), the old
// per-screen flows of the mock variant are listed in LEGACY and skipped; each journey PR removes the ones it replaces.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** Old mock-variant material, kept only as execution captures until its module is migrated. Only shrinks. */
export const LEGACY = [
  'flows/compartilhado',
  'flows/compartilhado-tablet',
  'flows/identidade-e-familia',
  'flows/saude-e-exercicios',
  'subflows/entrar.yaml',
  'subflows/abrir-convite.yaml',
  'subflows/abrir-familia.yaml',
  'subflows/abrir-treinos.yaml',
];
const legacy = (file) => LEGACY.some((entry) => relative(HERE, file) === entry || relative(HERE, file).startsWith(`${entry}/`));

export const FORBIDDEN = [
  [/\bpage\.route\s*\(|\bcontext\.route\s*\(|\brouteFromHAR\s*\(|\.route\s*\(\s*['"`*]/, 'network interception (page.route, context.route, HAR)'],
  [/x-dev-actor/i, 'forged identity header (x-dev-actor)'],
  [/\bmfp\.(persona|link|[a-z]+)\s*:/, 'launch argument mfp.* (simulated adapters)'],
  [/com\.myfamilypal\.app\.mock|MyFamilyPalMock|installMockDebug|\bvariante\s+mock\b/i, 'mock variant of the app'],
  [/dev\.fakeAdapters|\bFake[A-Z]\w+|InMemorySessionProvider|createDevSessionProvider/, 'simulated adapter'],
  [/addInitScript\s*\(|\bsetExtraHTTPHeaders\s*\(/, 'page tampering (init script or extra headers)'],
  [/localhost|127\.0\.0\.1/, 'local target (E2E runs against the deployed dev environment)'],
  [/MFP_E2E_TEST_KEY\s*[=:]\s*['"][^'"$]+['"]/, 'test key written in a file'],
  [/password\s*[=:]\s*['"][^'"$]{12,}['"]/i, 'fixed password (the password is drawn at each run)'],
];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === 'node_modules' || name === 'test-results') return [];
    return statSync(path).isDirectory() ? walk(path) : /\.(mjs|js|ts|yaml|yml)$/.test(name) ? [path] : [];
  });

/** Violations of one file: `{ line, rule, text }`. A line ending in `black-box-ok: <reason>` is accepted. */
export const check = (text) =>
  text.split(/\r?\n/).flatMap((line, index) =>
    /black-box-ok: \S/.test(line)
      ? []
      : FORBIDDEN.filter(([pattern]) => pattern.test(line)).map(([, rule]) => ({ line: index + 1, rule, text: line.trim() })),
  );

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const folders = process.argv.length > 2 ? process.argv.slice(2).map((p) => resolve(p)) : [join(HERE, 'flows'), join(HERE, 'subflows'), join(HERE, 'scripts')];
  let failures = 0;
  let files = 0;
  for (const folder of folders) {
    for (const file of walk(folder)) {
      if (legacy(file) || file === fileURLToPath(import.meta.url)) continue;
      files += 1;
      for (const hit of check(readFileSync(file, 'utf8'))) {
        failures += 1;
        console.error(`${relative(process.cwd(), file)}:${hit.line}: ${hit.rule}\n    ${hit.text}`);
      }
    }
  }
  if (failures) {
    console.error(`\n${failures} black-box violation(s). E2E uses everything real (ADR-0066).`);
    process.exit(1);
  }
  console.log(`ok: ${files} file(s), black box`);
}
