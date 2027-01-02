import type { DocumentClientLike } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoBaseCatalog } from '../adapters/outbound/dynamodb/dynamo-read-model.ts';
import { loadBucket } from '../adapters/outbound/s3/load-bucket.ts';
import { searchCatalog } from '../adapters/outbound/search/catalog-search.ts';
import { lazyIndex } from '../adapters/outbound/search/packaged-index.ts';
import { publishedBrandedIndex } from '../adapters/outbound/search/published-index.ts';
import type { BaseCatalogSource, BaseSearch } from '../ports/read-model.ts';
import type { Config } from './config.ts';

/** The catalog the families search, with the branded products where the environment has them; the operators' queries see the same one. */
export const createBaseCatalog = (client: DocumentClientLike, config: Config): BaseCatalogSource => {
  const generic = lazyIndex();
  const table = config.writeTableName as string;
  if (!config.brandedTableName || !config.loadBucket) return new DynamoBaseCatalog(client, table, generic);
  const branded = publishedBrandedIndex(loadBucket(config.loadBucket));
  // The products' index never rejects: after a failure the search goes on without it and logs the error.
  const index = { prepare: () => void branded(), search: async (q: BaseSearch) => searchCatalog(generic, await branded(), q), update: generic.update };
  return new DynamoBaseCatalog(client, table, index, { brandedTable: config.brandedTableName });
};
