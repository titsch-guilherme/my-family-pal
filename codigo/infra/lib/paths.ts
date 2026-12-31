// Where the stacks find the Lambda bundles built by each service (`pnpm --filter <side> build`) and the web dists.
// Every bundle passes the artifact check before it becomes an asset (ADR-0067), so a hand deploy (`cdk deploy`
// from the Mac, the dev preview) refuses a dist built with simulated code just as the pipeline does.
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scan } from '../scripts/verificar-sem-mock.ts';

const CODIGO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const checked = new Set<string>();
const withoutMocks = (path: string): string => {
  if (checked.has(path)) return path;
  const findings = scan([path]);
  if (findings.length > 0) {
    const list = findings.slice(0, 10).map((f) => `  ${f.file}: ${f.rule}: ${f.detail}`).join('\n');
    throw new Error(`Simulated code in ${path} (ADR-0067); rebuild it with the release build:\n${list}`);
  }
  checked.add(path);
  return path;
};

export const serviceDist = (service: string, side: 'command-side' | 'query-side', fn?: string): string => {
  const path = join(CODIGO, 'servicos', 'servicos-cqrs', `servico-${service}`, side, 'dist', ...(fn ? [fn] : ['lambda']));
  if (!existsSync(join(path, 'index.mjs'))) {
    throw new Error(`Lambda bundle not found at ${path}: run \`pnpm --filter @mfp/servico-${service}-${side.split('-')[0]} build\` first.`);
  }
  return withoutMocks(path);
};

/** Lambda bundles of the assistant (`pnpm --filter @mfp/api-agente build`). */
export const agentDist = (fn: 'lambda' | 'account-erasure' | 'admin-commands' | 'admin-queries' | 'data-export' | 'mcp-actions' | 'mcp-controls' = 'lambda'): string => {
  const path = join(CODIGO, 'servicos', 'api-agente', 'dist', fn);
  if (!existsSync(join(path, 'index.mjs'))) throw new Error(`Lambda bundle not found at ${path}: run \`pnpm --filter @mfp/api-agente build\` first.`);
  return withoutMocks(path);
};

/** Lambda bundle of the MCP server of the backoffice (`pnpm --filter @mfp/mcp-backoffice build`). */
export const mcpBackofficeDist = (): string => {
  const path = join(CODIGO, 'servicos', 'mcp-backoffice', 'dist', 'lambda');
  if (!existsSync(join(path, 'index.mjs'))) throw new Error(`Lambda bundle not found at ${path}: run \`pnpm --filter @mfp/mcp-backoffice build\` first.`);
  return withoutMocks(path);
};

/** Lambda bundles of the MCP server of the members, `index` and `cleanup` (`pnpm --filter @mfp/mcp-membros build`). */
export const mcpMembersDist = (): string => {
  const path = join(CODIGO, 'servicos', 'mcp-membros', 'dist', 'lambda');
  if (!existsSync(join(path, 'index.mjs'))) throw new Error(`Lambda bundle not found at ${path}: run \`pnpm --filter @mfp/mcp-membros build\` first.`);
  return withoutMocks(path);
};

export const infraFunction = (name: string): string => join(dirname(fileURLToPath(import.meta.url)), 'functions', name);

/** `dist/` of a web app (`landing-page`, `web-app/shell`, `web-app/modules/<id>`), built with `pnpm build`. */
export const webDist = (app: string): string => {
  const path = join(CODIGO, 'apps', app, 'dist');
  if (!existsSync(path)) throw new Error(`Web build not found at ${path}: run \`pnpm build\` in codigo/apps/${app} first.`);
  return withoutMocks(path);
};
