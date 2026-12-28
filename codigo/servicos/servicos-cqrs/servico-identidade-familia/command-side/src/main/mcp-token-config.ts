import type { McpTokenPlace } from '../domain/mcp-token.ts';

/** The issuer and the authorizer have to agree on it, so both read it here. */
export const mcpTokenPlace = (env: string): McpTokenPlace => ({ issuer: `mfp-${env}-mcp-token`, audience: `mfp-${env}-mcp-api` });

export const requiredVariables = <T extends string>(...names: readonly T[]): Readonly<Record<T, string>> => {
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`${missing.join(', ')} required.`);
  return Object.fromEntries(names.map((name) => [name, process.env[name]])) as Record<T, string>;
};
