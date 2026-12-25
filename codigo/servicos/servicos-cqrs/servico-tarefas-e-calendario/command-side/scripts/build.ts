// Empacotamento Lambda: bundle ESM único, Node 26, arm64 (ADR-0006/0033).
// Uso: `pnpm build` -> dist/lambda/index.mjs (+ sourcemap). Zip e publicação ficam no IaC/CI.
import { build } from 'esbuild';
import { assertNoLocalCode } from '../../../scripts/lambda-guard.ts';

const entries = { index: 'src/main/lambda.ts' };

assertNoLocalCode(await build({
  entryPoints: entries,
  outdir: 'dist/lambda',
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
