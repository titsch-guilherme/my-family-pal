// Checks that no simulated code reached an artifact that leaves the machine (ADR-0067): Lambda bundles, web dists,
// the synthesized cloud assembly (cdk.out), Android APK/AAB and iOS .app/.ipa. It reads what was actually built,
// whatever the source looks like, so a fake that slips past the build-time exclusion (composition roots per variant,
// release twins, Gradle/SPM variants) still fails the pipeline before anything is published.
//
//   node scripts/verificar-sem-mock.ts [--env dev|prod] [--json] <path> [<path> ...]
//
// <path> is a directory, a .zip/.apk/.aab/.ipa (unpacked with `unzip`), a .app bundle or a single file. Inside them:
// - text files (js, mjs, html, json, css, ...) and binaries (dex, Mach-O, ...) are searched for the markers below,
//   binaries by their printable strings (the same view `strings` gives);
// - source maps are not searched as text (they carry third-party sources): only their `sources` list, for a
//   local-only module (`*.local.ts`, fakes, seeds);
// - CloudFormation templates: no Lambda may run in a local mode (STORE=memory, TOKEN_CIPHER=local, ...); the synth
//   also refuses it (aspects/no-local-mode-guard.ts).
// With --env prod, the runtime toggles of the test login of ADR-0066 must be off wherever a config carries them
// (AppConfig `auth.password-sign-in.enabled`, Remote Config `auth_password_sign_in_ui_enabled`). Their code may be in
// the prod artifacts: it is real code, off by a toggle, not a mock. The synth lock of `auth.testAccounts`
// (envs/_schema.ts of ADR-0066) is not repeated here.
//
// Exit 0 when clean, 1 with the findings, 2 on usage errors.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

/** A name a simulated adapter, seed or local identity carries. Starts after a non-letter, so Swift mangled names
 * (`20InMemorySessionStoreC`) and dex descriptors (`Lcom/x/FakeRepo;`) match, `beginFakeDrag` does not. */
export const MARKERS: ReadonlyArray<{ readonly id: string; readonly pattern: RegExp }> = [
  { id: 'Fake*', pattern: /(?<![A-Za-z])Fake[A-Z][A-Za-z0-9_]*/g },
  { id: 'createFake*', pattern: /(?<![A-Za-z])createFake[A-Za-z0-9_]*/g },
  { id: 'InMemory*', pattern: /(?<![A-Za-z])InMemory[A-Z][A-Za-z0-9_]*/g },
  { id: 'Memory*Repository', pattern: /(?<![A-Za-z])Memory[A-Za-z0-9_]*(Repository|Mailer|Counter|Gateway)(?![a-z])/g },
  { id: 'Recording* (test double)', pattern: /(?<![A-Za-z])Recording(Notifier|RestAlerts|ActivityPresenter)(?![a-z])/g },
  { id: 'sample-family', pattern: /(?<![A-Za-z])(sample-family|SAMPLE_FAMILY|seedSampleFamily|sampleFamily)(?![A-Za-z])/g },
  { id: 'dev persona', pattern: /mfp\.dev-fake|mfp\.persona|PERSONA_(NOVA|KEY)/g },
  { id: 'dev.fakeAdapters', pattern: /dev\.fakeAdapters/g },
  { id: 'dev session', pattern: /createDevSessionProvider|localDevSession/g },
  { id: 'x-dev-actor', pattern: /x-dev-actor/gi },
  { id: 'local cipher', pattern: /LOCAL_DEVELOPMENT_KEY|createLocalFieldCipher/g },
  { id: 'local waitlist secret', pattern: /LOCAL_WAITLIST_SECRET/g },
];

/** Real code whose name looks like a marker (DEC-246): the web token store kept in memory by design (web-auth), the
 * iOS cache fallback when the disk is unavailable, and the WeakRef stand-ins of `thread-stream` (pino, in every
 * Lambda bundle). In binaries, a name qualified by a package or module that is not ours is third-party (Kotlin's `FakeKt`,
 * Firebase's `Logger$FakeLogger`, Google Utilities' `com.gul.KeychainStorage.InMemoryCache`). `FakeQuant` is a TensorFlow
 * Lite quantization op named inside ML Kit's barcode library (`lib/<abi>/libbarhopper_v3.so`, scanner of module 02). */
export const ALLOWED: Readonly<Record<'text' | 'binary', ReadonlySet<string>>> = {
  // JS bundles (web, Lambdas): the web-auth token store, thread-stream's stand-ins and the MCP SDK's default event bus.
  text: new Set(['InMemorySessionStore', 'FakeWeakRef', 'FakeFinalizationRegistry', 'InMemoryServerEventBus']),
  // Native binaries: the iOS cache fallback. The iOS `InMemorySessionStore` was a fake and is not allowed here.
  binary: new Set(['InMemoryCacheStore', 'FakeQuant']),
};

/** Modules that exist only for the local build and the tests (ADR-0067 §a), as a source map or a metafile names them. */
export const LOCAL_ONLY_SOURCE = /(\.local\.tsx?$|\/adapters\/outbound\/memory\/|\/src\/main\/(local|server)\.ts$|sample-family|\/seed\/|(service|admin)-kit\/src\/local\/|\/fakes?\/|(^|\/)fake[^/]*\.tsx?$)/i;

/** Lambda environment values that only a local run may use. */
export const LOCAL_MODE_ENV: Readonly<Record<string, RegExp>> = {
  STORE: /^memory$/,
  TOKEN_CIPHER: /^local$/,
  MAILER: /^memory$/,
  SEED_SAMPLE_FAMILY: /.*/,
  SERVICE_ENV: /^(local|test)$/,
};

/** Runtime toggles of the test login (ADR-0066): allowed on in dev, off in prod. */
export const PROD_OFF_TOGGLES = ['auth.password-sign-in.enabled', 'auth_password_sign_in_ui_enabled'] as const;

export type Finding = { readonly file: string; readonly rule: string; readonly detail: string };
export type ScanOptions = { readonly env?: 'dev' | 'prod' | undefined };

const TEXT = new Set(['.js', '.mjs', '.cjs', '.html', '.htm', '.json', '.css', '.txt', '.xml', '.svg', '.webmanifest', '.yaml', '.yml']);
const ARCHIVE = new Set(['.zip', '.apk', '.aab', '.ipa', '.jar']);
// Bytes that are surely not code or config: images, fonts, media.
const SKIP = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.mp3', '.mp4', '.wav', '.pdf']);

// Third-party code in an artifact: npm packages and the AWS CLI layer that CDK's BucketDeployment ships with its
// own Lambda (Python, with names such as FakeRawResponse). Our code never lives there.
const THIRD_PARTY_DIRS = new Set(['node_modules', '.git', 'awscli', '__pycache__', 'site-packages']);

/** Printable ASCII runs of 4 or more bytes, one per line (what `strings` prints). */
export const printable = (bytes: Uint8Array): string => {
  const out: string[] = [];
  let start = -1;
  for (let i = 0; i <= bytes.length; i++) {
    const b = i < bytes.length ? bytes[i]! : 0;
    const ok = b >= 0x20 && b < 0x7f;
    if (ok && start < 0) start = i;
    if (!ok && start >= 0) {
      if (i - start >= 4) out.push(Buffer.from(bytes.subarray(start, i)).toString('latin1'));
      start = -1;
    }
  }
  return out.join('\n');
};

// A Swift mangled name appends a kind letter and more to the type (`InMemoryCacheStoreCAA0d...`, `...StoreCfD`).
const allowed = (name: string, kind: Kind): boolean => {
  const names = ALLOWED[kind === 'text' ? 'text' : 'binary'];
  return names.has(name) || (kind === 'binary' && [...names].some((a) => name.startsWith(a) && /^[CVOP]/.test(name.slice(a.length))));
};

/** A Swift mangled name carries its length before it (`18InMemoryCacheStoreC...`): cut the match there, when the cut
 * still is a marker. */
const swiftName = (text: string, index: number, match: string, pattern: RegExp): string => {
  const digits = /(\d+)$/.exec(text.slice(Math.max(0, index - 4), index))?.[1];
  const length = digits ? Number(digits) : 0;
  if (length <= 0 || length > match.length) return match;
  const cut = match.slice(0, length);
  return new RegExp(`^(?:${pattern.source})$`).test(cut) ? cut : match;
};

/** The qualified name around a match in a binary (`Lkotlin/jvm/internal/FakeKt`, `com.gul.KeychainStorage.InMemoryCache`). */
const qualifiedAround = (text: string, index: number): string => {
  let start = index;
  while (start > 0 && /[A-Za-z0-9_/$.]/.test(text[start - 1]!)) start--;
  return text.slice(start, index);
};
type Origin = 'ours' | 'third-party' | 'unknown';
/** Java/ObjC qualifiers (`a/b/`, `a.b.`) name the package; ours is com.myfamilypal (Swift modules MFP*). */
const originOf = (qualifier: string): Origin => {
  if (/myfamilypal|(^|[/.$\d])MFP[A-Z]/.test(qualifier)) return 'ours';
  return /[/.]/.test(qualifier) ? 'third-party' : 'unknown';
};

type Kind = 'text' | 'dex' | 'binary';

/**
 * Markers in a text. In binaries a name only seen under a third-party package is skipped, also where the binary
 * repeats it unqualified (a dex keeps an inner class's simple name, as Firebase's `FakeLogger`); a name seen under our
 * package, or never qualified, is reported.
 */
export const markersIn = (text: string, kind: Kind = 'text'): Array<{ id: string; match: string }> => {
  const found = new Map<string, { id: string; match: string; origins: Set<Origin> }>();
  for (const { id, pattern } of MARKERS) {
    for (const m of text.matchAll(pattern)) {
      const name = kind === 'binary' ? swiftName(text, m.index, m[0], pattern) : m[0];
      if (allowed(name, kind)) continue;
      const key = `${id}:${name}`;
      const entry = found.get(key) ?? { id, match: name, origins: new Set<Origin>() };
      entry.origins.add(kind === 'text' ? 'unknown' : originOf(qualifiedAround(text, m.index)));
      found.set(key, entry);
    }
  }
  return [...found.values()]
    .filter((e) => e.origins.has('ours') || !e.origins.has('third-party'))
    .map(({ id, match }) => ({ id, match }));
};

/** Parses JSON values that a template or config embeds as strings (AppConfig hosted content, deployment data). */
const deepParse = (value: unknown): unknown => {
  if (typeof value === 'string' && /^\s*[[{]/.test(value)) {
    try {
      return deepParse(JSON.parse(value));
    } catch {
      return value;
    }
  }
  if (Array.isArray(value)) return value.map(deepParse);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepParse(v)]));
  return value;
};

const isOn = (value: unknown): boolean => {
  if (value === true || value === 'true') return true;
  if (value && typeof value === 'object') {
    const v = value as Record<string, unknown>;
    return ['enabled', 'value', 'defaultValue'].some((k) => k in v && isOn(v[k]));
  }
  return false;
};

/** Toggles of PROD_OFF_TOGGLES that a JSON document turns on, embedded JSON strings included. */
export const togglesOn = (json: unknown): string[] => {
  const on: string[] = [];
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      if ((PROD_OFF_TOGGLES as readonly string[]).includes(key) && isOn(value)) on.push(key);
      walk(value);
    }
  };
  walk(deepParse(json));
  return on;
};

/** Lambda functions of a CloudFormation template with an environment value of a local mode. */
export const localModeFunctions = (template: unknown): Array<{ logicalId: string; key: string; value: string }> => {
  const resources = (template as { Resources?: Record<string, { Type?: string; Properties?: Record<string, unknown> }> }).Resources ?? {};
  const out: Array<{ logicalId: string; key: string; value: string }> = [];
  for (const [logicalId, resource] of Object.entries(resources)) {
    if (resource.Type !== 'AWS::Lambda::Function') continue;
    const vars = (resource.Properties?.['Environment'] as { Variables?: Record<string, unknown> } | undefined)?.Variables ?? {};
    for (const [key, raw] of Object.entries(vars)) {
      const rule = LOCAL_MODE_ENV[key];
      if (rule && typeof raw === 'string' && rule.test(raw)) out.push({ logicalId, key, value: raw });
    }
  }
  return out;
};

const scanFile = (path: string, shown: string, options: ScanOptions, findings: Finding[]) => {
  const ext = extname(path).toLowerCase();
  if (SKIP.has(ext)) return;
  if (ext === '.map') {
    let sources: unknown;
    try {
      sources = JSON.parse(readFileSync(path, 'utf8')).sources;
    } catch {
      findings.push({ file: shown, rule: 'unreadable source map', detail: 'not JSON' });
      return;
    }
    for (const source of Array.isArray(sources) ? sources : []) {
      if (typeof source === 'string' && !source.includes('node_modules') && LOCAL_ONLY_SOURCE.test(source)) {
        findings.push({ file: shown, rule: 'local-only module in source map', detail: source });
      }
    }
    return;
  }
  const bytes = readFileSync(path);
  const text = TEXT.has(ext) ? bytes.toString('utf8') : printable(bytes);
  const kind: Kind = TEXT.has(ext) ? 'text' : ext === '.dex' ? 'dex' : 'binary';
  for (const { id, match } of markersIn(text, kind)) findings.push({ file: shown, rule: `marker ${id}`, detail: match });
  if (ext !== '.json') return;
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return;
  }
  if (path.endsWith('.template.json')) {
    for (const f of localModeFunctions(json)) findings.push({ file: shown, rule: 'Lambda in local mode', detail: `${f.logicalId}: ${f.key}=${f.value}` });
  }
  if (options.env === 'prod') {
    for (const toggle of togglesOn(json)) findings.push({ file: shown, rule: 'test login toggle on in prod (ADR-0066)', detail: toggle });
  }
};

const unzip = (archive: string): string => {
  const dir = mkdtempSync(join(tmpdir(), 'verificar-sem-mock-'));
  try {
    execFileSync('unzip', ['-qq', '-o', archive, '-d', dir], { stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (error) {
    // unzip exits 1 on warnings (e.g. a duplicate entry) with the files extracted; anything else is a failure.
    if ((error as { status?: number }).status !== 1) throw error;
  }
  return dir;
};

const scanPath = (path: string, shown: string, options: ScanOptions, findings: Finding[]) => {
  if (statSync(path).isDirectory()) {
    for (const entry of readdirSync(path).sort()) {
      if (THIRD_PARTY_DIRS.has(entry)) continue;
      scanPath(join(path, entry), `${shown}/${entry}`, options, findings);
    }
    return;
  }
  if (ARCHIVE.has(extname(path).toLowerCase())) {
    const dir = unzip(path);
    try {
      scanPath(dir, `${shown}!`, options, findings);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    return;
  }
  scanFile(path, shown, options, findings);
};

export const scan = (paths: readonly string[], options: ScanOptions = {}): Finding[] => {
  const findings: Finding[] = [];
  for (const path of paths) scanPath(path, path, options, findings);
  return findings;
};

const main = () => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { env: { type: 'string' }, json: { type: 'boolean', default: false } },
  });
  const env = values.env;
  if (positionals.length === 0 || (env !== undefined && env !== 'dev' && env !== 'prod')) {
    console.error('usage: verificar-sem-mock.ts [--env dev|prod] [--json] <path> [<path> ...]');
    process.exit(2);
  }
  const findings = scan(positionals, { env: env as ScanOptions['env'] });
  if (values.json) console.log(JSON.stringify({ paths: positionals, env: env ?? null, findings }, null, 2));
  else if (findings.length === 0) console.log(`verificar-sem-mock: OK (${positionals.join(', ')})`);
  else {
    for (const f of findings) console.error(`${f.file}: ${f.rule}: ${f.detail}`);
    console.error(`verificar-sem-mock: ${findings.length} finding(s): simulated code in an artifact that leaves the machine (ADR-0067).`);
  }
  process.exit(findings.length === 0 ? 0 : 1);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
