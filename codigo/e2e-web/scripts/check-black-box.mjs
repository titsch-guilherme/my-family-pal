#!/usr/bin/env node
// Fails when an E2E journey stops being a black box (ADR-0066, estratégia de testes §2.7, rule 1): no mock variant, no
// `mfp.*` launch argument, no network interception, no forged identity, no simulated adapter, no fixed credential.
// Usage: node scripts/check-black-box.mjs [--base <git ref>] [folder ...]   (default: journeys and support of this package)
// `--base` is accepted so the CI calls this check and the one of e2e-mobile the same way; here it changes nothing,
// because the web journeys have no list of legacy flows to compare with the base.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');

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

/** Folders to check and the base ref, from the command line. `--base` without a ref is an error, not a folder. */
export const parseArgs = (argv) => {
  const args = [...argv];
  const at = args.indexOf('--base');
  let base;
  if (at >= 0) {
    [, base] = args.splice(at, 2);
    if (!base || base.startsWith('--')) throw new Error('--base needs a git ref');
  }
  return { base, folders: args.length ? args.map((p) => resolve(p)) : [join(HERE, 'journeys'), join(HERE, 'support')] };
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let folders;
  try {
    ({ folders } = parseArgs(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  let failures = 0;
  let files = 0;
  for (const folder of folders) {
    for (const file of walk(folder)) {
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
