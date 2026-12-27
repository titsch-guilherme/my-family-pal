// Empacotamento Lambda: um bundle ESM por função, Node 26, arm64 (ADR-0006/0033).
// Uso: `pnpm build` -> dist/{query-api,admin-query,projector,management}/index.mjs. Zip e publicação ficam no IaC/CI.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { buildIndex, readArtifact } from '../src/adapters/outbound/search/base-index.ts';
import { INDEX_FILE } from '../src/adapters/outbound/search/packaged-index.ts';
import { BRANDED_MANIFEST } from '../src/adapters/outbound/search/published-index.ts';
import { assertNoLocalCode } from '../../../scripts/lambda-guard.ts';

const banner = [
  "import { createRequire as __mfpCreateRequire } from 'node:module';",
  "import { fileURLToPath as __mfpFileURLToPath } from 'node:url';",
  "import { dirname as __mfpDirname } from 'node:path';",
  'const require = __mfpCreateRequire(import.meta.url);',
  'const __filename = __mfpFileURLToPath(import.meta.url);',
  'const __dirname = __mfpDirname(__filename);',
].join('\n');

const functions = {
  'query-api': 'src/main/lambda.ts',
  'admin-query': 'src/main/admin-lambda.ts',
  projector: 'src/main/projector-lambda.ts',
  // The operators' queries (ADR-0061).
  management: 'src/main/management-lambda.ts',
} as const;

for (const [name, entry] of Object.entries(functions)) {
  assertNoLocalCode(await build({
    entryPoints: { index: entry },
    outdir: `dist/${name}`,
    outExtension: { '.js': '.mjs' },
    bundle: true,
    platform: 'node',
    target: 'node26',
    format: 'esm',
    sourcemap: true,
    minify: false,
    banner: { js: banner },
    logLevel: 'info',
    metafile: true,
  }));
}

// The name index of the base food catalog goes next to the bundles that search foods (ADR-0074 item 5), built from the same
// load artifact the deploy applies to DynamoDB (MiniSearch, ADR-0075).
const artifact = new URL('../../../../../ferramentas-de-carga/alimentos/artefato/alimentos-base.jsonl.gz', import.meta.url);
const { json, count } = buildIndex(readArtifact(readFileSync(artifact)));
const searching = ['query-api', 'admin-query'] satisfies Array<keyof typeof functions>;
for (const name of searching) writeFileSync(`dist/${name}/${INDEX_FILE}`, json);
console.log(`base catalog index: ${count} item(s)`);

// The index of the branded products is in S3 (ADR-0074 item 2): only the manifest that points to it goes along.
const brandedManifest = new URL('../../alimentos-de-marca/artefato/manifesto.json', new URL('./', artifact));
if (existsSync(brandedManifest)) for (const name of searching) copyFileSync(brandedManifest, `dist/${name}/${BRANDED_MANIFEST}`);
