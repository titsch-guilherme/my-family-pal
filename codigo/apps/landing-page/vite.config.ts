import path from 'node:path';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const REPO_ROOT = path.resolve(import.meta.dirname, '../../..');

/**
 * Em produção a CloudFront Function reescreve `/invite/<token>` para `/invite/index.html` (ADR-0023).
 * Dev e preview reproduzem a regra (em dev serve o template raiz, que renderiza no cliente).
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
    // @mfp/ui/styles.css faz @import de 05-design/ (fora de codigo/): libera a raiz do repositório.
    fs: { allow: [REPO_ROOT] },
  },
  ssr: { noExternal: [/^@mfp\//] },
  build: { outDir: 'dist', emptyOutDir: true },
  test: { environment: 'node', include: ['tests/**/*.test.{ts,tsx}'] },
});
