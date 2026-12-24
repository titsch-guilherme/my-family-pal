import { readdirSync, readFileSync } from 'node:fs';

const SERVICES = new URL('../../', import.meta.url);
const CONTRACT_IMPORT = /from '@mfp\/contracts\/([a-z]+)\/admin\/(?:commands|queries)\/(Admin\w+)\.v\d+\.json'/g;

/**
 * Operations (`family/AdminGetUser`) that some service of this commit already serves. The others have a contract and no
 * route: outside the local environment their tools stay out of the list (ADR-0067).
 */
export const implementedOperations = (): string[] => {
  const sources = readdirSync(SERVICES, { recursive: true, encoding: 'utf8' })
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => /\/src\/adapters\/inbound\/.+\.ts$/.test(path) && !/(^|\/)(node_modules|dist|mcp-backoffice)\//.test(path));
  const found = sources.flatMap((path) =>
    [...readFileSync(new URL(path, SERVICES), 'utf8').matchAll(CONTRACT_IMPORT)].map(([, service, name]) => `${service}/${name}`),
  );
  return [...new Set(found)].toSorted();
};
