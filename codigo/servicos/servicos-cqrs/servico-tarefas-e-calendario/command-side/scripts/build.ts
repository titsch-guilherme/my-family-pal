// Empacotamento Lambda: um bundle ESM por função, Node 26, arm64 (ADR-0006/0033).
// Uso: `pnpm build` -> dist/lambda, dist/data-export, dist/data-erasure, dist/calendar-sync e dist/reminders (index.mjs + sourcemap). Zip e publicação ficam no IaC/CI.
import { build } from 'esbuild';
import { assertNoLocalCode } from '../../../scripts/lambda-guard.ts';

const functions = {
  lambda: 'src/main/lambda.ts',
  'data-export': 'src/main/data-export-lambda.ts',
  // Apaga o que era de uma família excluída (RNF-PRIV-006).
  'data-erasure': 'src/main/data-erasure-lambda.ts',
  // Agendas conectadas: lê a agenda de fora e atualiza a cópia (ADR-0088).
  'calendar-sync': 'src/main/calendar-sync-lambda.ts',
  // Lembretes: pede ao serviço de notificações o próximo de cada tarefa e evento (ADR-0089).
  reminders: 'src/main/reminders-lambda.ts',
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
