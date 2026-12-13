import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { releaseTwins } from '../scripts/vite-release.ts';

// Repository root: `@mfp/ui/styles.css` @imports 05-design/design-system/** (outside codigo/).
const repoRoot = path.resolve(import.meta.dirname, '../../..');

export default defineConfig({
  plugins: [react(), releaseTwins()],
  // Served at the root of admin.<domain> (ADR-0003); the administrative API is the same origin, at /api.
  base: '/',
  server: {
    port: 3200,
    fs: { allow: [repoRoot] },
    // Dev against a local service: VITE_ADMIN_API_PROXY=http://localhost:4000 (otherwise the local fakes, with dev.fakeAdapters).
    ...(process.env.VITE_ADMIN_API_PROXY ? { proxy: { '/api': process.env.VITE_ADMIN_API_PROXY } } : {}),
  },
  preview: { port: 3201 },
  build: { outDir: 'dist', sourcemap: true },
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
});
