// Empacotamento Lambda: bundle ESM único, Node 26, arm64 (ADR-0006/0033).
// Uso: `pnpm build` -> dist/lambda/index.mjs (+ sourcemap). Zip e publicação ficam no IaC/CI.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { build } from 'esbuild';
import { ARTIFACT_FILE, MANIFEST_FILE, RECIPES_FILE } from '../src/main/base-catalog-load.ts';
import { BRANDED_MANIFEST } from '../src/main/branded-catalog-load.ts';
import { assertNoLocalCode } from '../../../scripts/lambda-guard.ts';

// `lambda`: the families' command API. `admin-command`: the families' data for the operators. `management`: the operators' base catalog (ADR-0061).
// `catalog-batch`: goes through the lines of the operators' batches. `base-food-recipes`: the families' recipes after a correction of the base catalog.
// `food-suggestions`: the products the families register, for the operators' queue.
// `base-catalog-load`: the loads applied at deploy (ADR-0074), with the artifacts next to it.
// `branded-catalog-load`: the same for the branded products, whose artifact is in S3 and only the manifest goes along.
// `data-export`: its part of the copy of the data a person asked for (RF-BKO-ACAO-007).
// `data-erasure`: what a deleted family leaves behind (RNF-PRIV-006).
const functions = {
  lambda: 'src/main/lambda.ts',
  'admin-command': 'src/main/admin-lambda.ts',
  management: 'src/main/management-lambda.ts',
  'catalog-batch': 'src/main/catalog-batch-lambda.ts',
  'base-food-recipes': 'src/main/base-food-recipes-lambda.ts',
  'food-suggestions': 'src/main/food-suggestions-lambda.ts',
  'base-catalog-load': 'src/main/base-catalog-load-lambda.ts',
  'branded-catalog-load': 'src/main/branded-catalog-load-lambda.ts',
  'data-export': 'src/main/data-export-lambda.ts',
  'data-erasure': 'src/main/data-erasure-lambda.ts',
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
    // Dependências CJS (pino, fastify...) usam require/__dirname dentro do bundle ESM.
    banner: {
      js: [
        "import { createRequire as __mfpCreateRequire } from 'node:module';",
        "import { fileURLToPath as __mfpFileURLToPath } from 'node:url';",
        "import { dirname as __mfpDirname } from 'node:path';",
        'const require = __mfpCreateRequire(import.meta.url);',
        'const __filename = __mfpFileURLToPath(import.meta.url);',
        'const __dirname = __mfpDirname(__filename);',
      ].join('\n'),
    },
    logLevel: 'info',
    metafile: true,
  }));
}

const artifactDir = new URL('../../../../../ferramentas-de-carga/alimentos/artefato/', import.meta.url);
for (const file of [ARTIFACT_FILE, MANIFEST_FILE]) copyFileSync(new URL(file, artifactDir), `dist/base-catalog-load/${file}`);
const brandedManifest = new URL('../../alimentos-de-marca/artefato/manifesto.json', artifactDir);
if (existsSync(brandedManifest)) copyFileSync(brandedManifest, `dist/branded-catalog-load/${BRANDED_MANIFEST}`);

const recipesDir = new URL('../../../../../ferramentas-de-carga/receitas/artefato/', import.meta.url);
mkdirSync('dist/base-catalog-load/receitas', { recursive: true });
for (const file of [RECIPES_FILE, MANIFEST_FILE]) copyFileSync(new URL(file, recipesDir), `dist/base-catalog-load/receitas/${file}`);
