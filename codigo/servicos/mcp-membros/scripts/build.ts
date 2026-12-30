// Lambda packaging: one ESM bundle per function, Node 26, arm64 (ADR-0006/0033). Usage: `pnpm build` -> dist/lambda/index.mjs
// and cleanup.mjs (+ sourcemaps). Zipping and publishing belong to IaC/CI.
import { build } from 'esbuild';
import { assertNoLocalCode } from '../../servicos-cqrs/scripts/lambda-guard.ts';

assertNoLocalCode(await build({
  entryPoints: { index: 'src/main/lambda.ts', cleanup: 'src/main/cleanup-lambda.ts' },
  outdir: 'dist/lambda',
  outExtension: { '.js': '.mjs' },
  bundle: true,
  platform: 'node',
  target: 'node26',
  format: 'esm',
  sourcemap: true,
  minify: false,
  // CJS dependencies (pino, fastify...) use require/__dirname inside the ESM bundle.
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
