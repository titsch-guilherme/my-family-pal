// Lambda packaging: one ESM bundle per function, Node 26, arm64 (ADR-0006/0033).
// Usage: `pnpm build` -> dist/query-api/, dist/admin-query/, dist/projector/, dist/timeline/, dist/cognito-triggers/ and dist/token-handler/ (index.mjs). Zipping and publishing belong to IaC/CI.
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
  'query-api': 'src/main/lambda.ts',
  'admin-query': 'src/main/admin-lambda.ts',
  projector: 'src/main/projector-lambda.ts',
  timeline: 'src/main/timeline-lambda.ts',
  'cognito-triggers': 'src/main/cognito-lambda.ts',
  'token-handler': 'src/main/token-handler-lambda.ts',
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
