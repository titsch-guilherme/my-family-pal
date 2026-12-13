// Vite side of ADR-0067 (web-admin-app and landing-page; the web-app does the same in tooling/create-config.mjs):
// every `*.local.ts(x)` module has a `*.release.ts(x)` twin with the same exports and no simulated code. The dev server
// (pnpm local:up) and Vitest use the `.local` file; `vite build`, the only output that is published (dev and prod),
// resolves every import of it to the release twin. The build also drops the local `config.json` copied from `public/`
// (it turns `dev.fakeAdapters` on): the environment's config.json is written by the infra (ADR-0004).
import { rm } from 'node:fs/promises';
import path from 'node:path';

/** The parts of Vite's plugin API this file uses (structural: `codigo/apps/scripts` has no dependencies of its own). */
interface ResolvedConfig {
  readonly root: string;
  readonly build: { readonly outDir: string };
}
interface ResolveContext {
  resolve(source: string, importer: string | undefined, options: Record<string, unknown>): Promise<unknown>;
  error(message: string): never;
}
export interface ReleaseTwinsPlugin {
  readonly name: string;
  readonly apply: 'build';
  readonly enforce: 'pre';
  configResolved(resolved: ResolvedConfig): void;
  resolveId(this: ResolveContext, source: string, importer: string | undefined, options: Record<string, unknown>): Promise<unknown>;
  closeBundle(): Promise<void>;
}

export const LOCAL_ONLY_REQUEST = /\.local(\.tsx?)?$/;

export function releaseTwins(): ReleaseTwinsPlugin {
  let config: ResolvedConfig | undefined;
  return {
    name: 'mfp-release-twins',
    apply: 'build',
    enforce: 'pre',
    configResolved(resolved) {
      config = resolved;
    },
    async resolveId(source, importer, options) {
      if (!LOCAL_ONLY_REQUEST.test(source)) return null;
      const twin = source.replace(LOCAL_ONLY_REQUEST, (_m: string, ext: string | undefined) => `.release${ext ?? ''}`);
      const resolved = await this.resolve(twin, importer, { ...options, skipSelf: true });
      if (!resolved) this.error(`ADR-0067: ${source} has no release twin (${twin})`);
      return resolved;
    },
    async closeBundle() {
      if (!config) return;
      await rm(path.resolve(config.root, config.build.outDir, 'config.json'), { force: true });
    },
  };
}
