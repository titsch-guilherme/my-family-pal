// Where the stacks find the Lambda bundles built by each service (`pnpm --filter <side> build`).
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CODIGO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const serviceDist = (service: string, side: 'command-side' | 'query-side', fn?: string): string => {
  const path = join(CODIGO, 'servicos', 'servicos-cqrs', `servico-${service}`, side, 'dist', ...(fn ? [fn] : ['lambda']));
  if (!existsSync(join(path, 'index.mjs'))) {
    throw new Error(`Lambda bundle not found at ${path}: run \`pnpm --filter @mfp/servico-${service}-${side.split('-')[0]} build\` first.`);
  }
  return path;
};

export const infraFunction = (name: string): string => join(dirname(fileURLToPath(import.meta.url)), 'functions', name);

/** `dist/` of a web app (`landing-page`, `web-app/shell`, `web-app/modules/<id>`), built with `pnpm build`. */
export const webDist = (app: string): string => {
  const path = join(CODIGO, 'apps', app, 'dist');
  if (!existsSync(path)) throw new Error(`Web build not found at ${path}: run \`pnpm build\` in codigo/apps/${app} first.`);
  return path;
};
