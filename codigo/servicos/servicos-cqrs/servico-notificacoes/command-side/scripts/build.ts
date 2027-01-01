// Lambda packaging: one ESM bundle per function, Node 26, arm64 (ADR-0006/0033).
// Usage: `pnpm build` -> dist/{lambda,intake,delivery,data-export,data-erasure}/index.mjs. Zipping and publishing belong to IaC/CI.
import { build } from 'esbuild';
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
  lambda: 'src/main/lambda.ts',
  // Events of the family and requests of reminders.
  intake: 'src/main/intake-lambda.ts',
  // Reminders whose time came, out through FCM.
  delivery: 'src/main/delivery-lambda.ts',
  // Copy of the data a person asked for.
  'data-export': 'src/main/data-export-lambda.ts',
  // Erases what was of a deleted family.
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
    banner: { js: banner },
    logLevel: 'info',
    metafile: true,
  }));
}
