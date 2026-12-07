import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Raiz do repositório: `@mfp/ui/styles.css` faz @import de 05-design/design-system/** (fora de codigo/).
const repoRoot = path.resolve(import.meta.dirname, '../../..');

export default defineConfig({
  plugins: [react()],
  // Servido na raiz de admin.<domínio> (ADR-0003); a API administrativa é a mesma origem, em /api.
  base: '/',
  server: {
    port: 3200,
    fs: { allow: [repoRoot] },
    // Dev contra um serviço local: VITE_ADMIN_API_PROXY=http://localhost:4000 (senão use dev.fakeAdapters).
    ...(process.env.VITE_ADMIN_API_PROXY ? { proxy: { '/api': process.env.VITE_ADMIN_API_PROXY } } : {}),
  },
  preview: { port: 3201 },
  build: { outDir: 'dist', sourcemap: true },
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
});
