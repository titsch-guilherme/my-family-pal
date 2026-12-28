// Lambda packaging: one ESM bundle per function, Node 26, arm64 (ADR-0006/0033).
// Usage: `pnpm build` -> dist/lambda, dist/admin-command, dist/test-account-purge, dist/account-erasure and dist/unconfirmed-purge (index.mjs + sourcemaps). Zipping and publishing belong to IaC/CI.
import { build } from 'esbuild';
import { assertNoLocalCode } from '../../../scripts/lambda-guard.ts';

// `lambda`: the HTTP API. `test-account-purge`: daily purge of E2E test accounts (ADR-0066), a bundle of its own that
// the IaC only deploys where the capability exists (never in prod). `unconfirmed-purge`: daily purge of password
// accounts that never confirmed their e-mail (RN-IDF-SENHA-005), every environment.
const functions = {
  lambda: 'src/main/lambda.ts',
  // Management commands of the operators, on the API of the backoffice (ADR-0061).
  'admin-command': 'src/main/admin-lambda.ts',
  'test-account-purge': 'src/main/test-account-purge-lambda.ts',
  // Deletes the sign-in of an erased account from the user pool (EVT-UserAccountDeleted, cr01 IDF-001).
  'account-erasure': 'src/main/account-erasure-lambda.ts',
  'unconfirmed-purge': 'src/main/unconfirmed-purge-lambda.ts',
  // Expires the open invites past their validity, on a schedule (CMD-ExpireInvite, cr01 IDF-007).
  'invite-expiry': 'src/main/invite-expiry-lambda.ts',
  // Whether a login of an AI client still comes in, for the MCP server of the members (ADR-0084 §3).
  'mcp-gate': 'src/main/mcp-gate-lambda.ts',
  // Token of that server for the services: who signs it, and who checks it (ADR-0084 §5).
  'mcp-token': 'src/main/mcp-token-lambda.ts',
  'mcp-authorizer': 'src/main/mcp-authorizer-lambda.ts',
} as const;

// CJS dependencies (pino, fastify...) use require/__dirname inside the ESM bundle.
const banner = [
  "import { createRequire as __mfpCreateRequire } from 'node:module';",
  "import { fileURLToPath as __mfpFileURLToPath } from 'node:url';",
  "import { dirname as __mfpDirname } from 'node:path';",
  'const require = __mfpCreateRequire(import.meta.url);',
  'const __filename = __mfpFileURLToPath(import.meta.url);',
  'const __dirname = __mfpDirname(__filename);',
].join('\n');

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
