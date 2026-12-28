// Packaging: single ESM bundles, Node 26 (ADR-0007/0033). Usage: `pnpm build` -> dist/container/index.mjs (AgentCore)
// and dist/lambda/index.mjs (plan B, API Gateway with response streaming) and dist/account-erasure/index.mjs (reaction to a
// deleted account), dist/admin-{commands,queries}/index.mjs (management operations, ADR-0061) and dist/data-export/index.mjs
// (copy of the data a person asked for), dist/mcp-{actions,controls}/index.mjs (what the MCP server of the members did, and what the
// team set for it, ADR-0084), each with its sourcemap.
import { build } from 'esbuild';
import { assertNoLocalCode } from '../../servicos-cqrs/scripts/lambda-guard.ts';

const ENTRIES = { container: 'src/main/runtime.ts', lambda: 'src/main/lambda.ts', 'account-erasure': 'src/main/account-erasure-lambda.ts', 'admin-commands': 'src/main/admin-commands-lambda.ts', 'admin-queries': 'src/main/admin-queries-lambda.ts', 'data-export': 'src/main/data-export-lambda.ts', 'mcp-actions': 'src/main/mcp-actions-lambda.ts', 'mcp-controls': 'src/main/mcp-controls-lambda.ts' };

for (const [target, entry] of Object.entries(ENTRIES)) {
  assertNoLocalCode(await build({
    entryPoints: { index: entry },
    outdir: `dist/${target}`,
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
}
