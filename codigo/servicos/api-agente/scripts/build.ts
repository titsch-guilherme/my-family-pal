// Container packaging: single ESM bundle, Node 26 (ADR-0007/0033). The same bundle runs in AgentCore and, through the
// Lambda Web Adapter, in the plan B. Usage: `pnpm build` -> dist/container/index.mjs (+ sourcemap).
import { build } from 'esbuild';
import { assertNoLocalCode } from '../../servicos-cqrs/scripts/lambda-guard.ts';

assertNoLocalCode(await build({
  entryPoints: { index: 'src/main/runtime.ts' },
  outdir: 'dist/container',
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
