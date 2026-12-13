// Release twin of `local-adapters.local.ts` (ADR-0067): what the production build of the catalog module gets instead of
// the fake. Same exports, no simulated code.
import type { CatalogGateway } from '../domain/catalog-overview.ts';

export const localGateway: (() => CatalogGateway) | undefined = undefined;
