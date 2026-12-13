// Lambda packaging: single ESM bundle, Node 26, arm64 (ADR-0006/0033).
// Usage: `pnpm build` -> dist/{lambda,mailer,notifications}/index.mjs (+ sourcemap). Zipping and publishing belong to IaC/CI.
import { build } from 'esbuild';
import { assertNoLocalCode } from '../../../scripts/lambda-guard.ts';

// One bundle per Lambda: the public commands, the confirmation email reaction and the SES notifications.
const bundles = {
  lambda: 'src/main/lambda.ts',
  mailer: 'src/main/mailer-lambda.ts',
  notifications: 'src/main/notifications-lambda.ts',
};

for (const [dir, entry] of Object.entries(bundles)) {
  assertNoLocalCode(await build({
    entryPoints: { index: entry },
    outdir: `dist/${dir}`,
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
