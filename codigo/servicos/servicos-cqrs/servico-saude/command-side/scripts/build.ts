// Empacotamento Lambda: um bundle ESM por função, Node 26, arm64 (ADR-0006/0033).
// Uso: `pnpm build` -> dist/lambda, dist/admin-command, dist/data-export e dist/data-erasure (index.mjs + sourcemap). Zip e publicação ficam no IaC/CI.
import { build } from 'esbuild';
import { assertNoLocalCode } from '../../../scripts/lambda-guard.ts';

const functions = { lambda: 'src/main/lambda.ts', 'admin-command': 'src/main/admin-lambda.ts', 'data-export': 'src/main/data-export-lambda.ts', 'data-erasure': 'src/main/data-erasure-lambda.ts' } as const;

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
