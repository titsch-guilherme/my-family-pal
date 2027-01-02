import path from 'node:path';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { releaseTwins } from '../scripts/vite-release.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '../../..');

/** Release reported to CloudWatch RUM: `LANDING_VERSION`, else the commit built by the CI (cr01 LND-015). */
const VERSION = process.env['LANDING_VERSION'] || process.env['GITHUB_SHA']?.slice(0, 12) || 'local';

/**
 * In production the CloudFront Function rewrites `/invite/<token>` to `/invite/index.html` (ADR-0023).
 * Dev and preview reproduce the rule (in dev it serves the root template, which renders on the client).
 */
function inviteRewrite(target: string): Plugin['configureServer'] {
  return (server) => {
    server.middlewares.use((req, _res, next) => {
      if (req.url && /^\/invite\/[^/?#]+/.test(req.url) && !req.url.startsWith('/invite/index.html')) req.url = target;
      next();
    });
  };
}

export default defineConfig({
  plugins: [
    react(),
    releaseTwins(),
    {
      name: 'mfp-invite-rewrite',
      configureServer: inviteRewrite('/'),
      configurePreviewServer: inviteRewrite('/invite/index.html') as never,
    },
  ],
  server: {
    // Fixed port of the local environment (ADR-0035): no collision with the other dev servers.
    port: 3300,
    strictPort: true,
    // @mfp/ui/styles.css @imports 05-design/ (outside codigo/): allows the repository root.
    fs: { allow: [REPO_ROOT] },
  },
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(VERSION),
    // Year of the pre-rendered footer, the same in the HTML and in the first client render (RF-LND-INICIO-011).
    'import.meta.env.VITE_BUILD_YEAR': JSON.stringify(String(new Date().getFullYear())),
  },
  ssr: { noExternal: [/^@mfp\//] },
  build: { outDir: 'dist', emptyOutDir: true },
  test: { environment: 'node', include: ['tests/**/*.test.{ts,tsx}'] },
});
