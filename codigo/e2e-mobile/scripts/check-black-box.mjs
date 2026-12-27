#!/usr/bin/env node
// Fails when an E2E journey stops being a black box (ADR-0066, estratégia de testes §2.7, rule 1): no mock variant, no
// `mfp.*` launch argument, no network interception, no forged identity, no simulated adapter, no fixed credential.
// Usage: node scripts/check-black-box.mjs [folder ...]   (default: the black-box journeys, subflows and scripts)
// Same rules as codigo/e2e-web/scripts/check-black-box.mjs. While the migration lasts (ADR-0066, Transição), the old
// per-screen flows of the mock variant are listed in LEGACY, file by file, and skipped. LEGACY is a debt that only
// shrinks: with `--base <git ref>` (the CI passes the base of the pull request) an entry that the base does not have
// fails, and an entry whose file is gone fails too. A flow outside LEGACY has to sign in with the test account.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allJourneys, checkJourneys } from './checar-roteiro.mjs';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/**
 * Mock-variant flows that still exist, one file per line: the three invite link ones (the dev iOS app does not get the
 * link, PQ-182) and the workout ones of module 03, which have no black-box journey yet. Never add to it: a new
 * flow is a real journey or a native test.
 */
export const LEGACY = [
  'flows/identidade-e-familia/aceitar-convite-fluxo.yaml',
  'flows/identidade-e-familia/aceitar-convite.yaml',
  'flows/identidade-e-familia/convite-indisponivel.yaml',
  'flows/saude-e-exercicios/01-montar-plano.yaml',
  'flows/saude-e-exercicios/02-fazer-treino-guiado.yaml',
  'flows/saude-e-exercicios/fazer-treino-guiado.yaml',
  'flows/saude-e-exercicios/segundo-plano-ios.yaml',
  'flows/saude-e-exercicios/segundo-plano.yaml',
  'subflows/abrir-convite.yaml',
  'subflows/abrir-treinos.yaml',
  'subflows/entrar.yaml',
];
/** The subflows that sign in for real (RF-IDF-TESTE-002): every flow outside LEGACY goes through one of them. */
export const REAL_SIGN_IN = /subflows\/entrar-conta-de-teste(-no-safari)?\.yaml/;
const legacy = (file) => LEGACY.includes(relative(HERE, file));

const SUBFLOW = /^\s*(?:-\s*runFlow|file):\s*['"]?([^\s'"#]+\.ya?ml)/gm;

/**
 * A flow (not a subflow) that never calls the real sign-in is not a journey: it depends on a session someone forged.
 * With `folder`, the one of the flow, the sign-in may also be inside a subflow it calls.
 */
export const entersForReal = (text, folder, seen = new Set()) => {
  const calls = text.replace(/^\s*#.*$/gm, '');
  if (REAL_SIGN_IN.test(calls)) return true;
  // Between subflows the path has no folder.
  if (/(?:runFlow|file):\s*entrar-conta-de-teste(-no-safari)?\.yaml/.test(calls)) return true;
  if (!folder) return false;
  return [...calls.matchAll(SUBFLOW)].some(([, called]) => {
    const path = resolve(folder, called);
    if (seen.has(path) || !existsSync(path)) return false;
    seen.add(path);
    return entersForReal(readFileSync(path, 'utf8'), dirname(path), seen);
  });
};

/** The quoted entries of `export const LEGACY = [...]` in the source of this script at another revision. */
export const legacyOf = (source) => {
  const list = /export const LEGACY = \[([\s\S]*?)\];/.exec(source);
  return list ? [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
};

/** Entries that the base does not cover. A base still listing folders (before the file-by-file list) covers nothing new. */
export const grown = (head, base) => head.filter((entry) => !base.includes(entry));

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
  const args = process.argv.slice(2);
  const at = args.indexOf('--base');
  const base = at >= 0 ? args.splice(at, 2)[1] : undefined;
  const folders = args.length ? args.map((p) => resolve(p)) : [join(HERE, 'flows'), join(HERE, 'subflows'), join(HERE, 'scripts')];
  let failures = 0;
  let files = 0;
  for (const entry of LEGACY) {
    if (!existsSync(join(HERE, entry))) {
      failures += 1;
      console.error(`LEGACY: ${entry} no longer exists; take it off the list`);
    }
  }
  if (base) {
    const self = relative(execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: HERE, encoding: 'utf8' }).trim(), fileURLToPath(import.meta.url));
    const before = legacyOf(execFileSync('git', ['show', `${base}:${self}`], { cwd: HERE, encoding: 'utf8' }));
    // The first file-by-file list replaces folders, so there is nothing to compare with while the base lists folders.
    const comparable = before.length > 0 && before.every((entry) => /\.ya?ml$/.test(entry));
    for (const entry of comparable ? grown(LEGACY, before) : []) {
      failures += 1;
      console.error(`LEGACY: ${entry} is new on the list; the list only shrinks (ADR-0066)`);
    }
  }
  for (const folder of folders) {
    for (const file of walk(folder)) {
      if (legacy(file) || file === fileURLToPath(import.meta.url) || /\.test\.mjs$/.test(file)) continue;
      files += 1;
      if (relative(HERE, file).startsWith('flows/') && !entersForReal(readFileSync(file, 'utf8'), dirname(file))) {
        failures += 1;
        console.error(`${relative(process.cwd(), file)}: no real sign-in (subflows/entrar-conta-de-teste.yaml); a flow on simulated data is not E2E`);
      }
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
  // The mistakes that fail a journey on the device only warn (DEC-2384); rodar.sh and the CI print them from here.
  for (const warning of checkJourneys(allJourneys())) console.log(`AVISO ${warning}`);
}
