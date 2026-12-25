// Lambda that applies the base catalog loads at deploy, foods and then the recipes made of them (ADR-0074 item 3): a CDK Trigger runs it after the
// service is deployed, whenever a packaged artifact changes. The artifacts travel next to this bundle.
import { fileURLToPath } from 'node:url';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoBaseCatalogLoadStore, RECIPE_PARTITION } from '../adapters/outbound/dynamodb/dynamo-base-catalog-load.ts';
import { applyBaseCatalog, type LoadReport } from '../application/apply-base-catalog.ts';
import { readBaseCatalogArtifact, readBaseRecipesArtifact } from './base-catalog-load.ts';

const log = (catalog: string, report: LoadReport) => console.log(JSON.stringify({ msg: 'base catalog load', catalog, ...report, conflicts: report.conflicts.length }));

export const handler = async () => {
  const table = process.env['TABLE_NAME'];
  if (!table) throw new Error('TABLE_NAME is required');
  const client = createDocumentClient();
  const here = (folder: string) => fileURLToPath(new URL(folder, import.meta.url));
  const foods = readBaseCatalogArtifact(here('.'));
  const recipes = readBaseRecipesArtifact(here('receitas/'));
  const foodReport = await applyBaseCatalog(new DynamoBaseCatalogLoadStore(client, table), foods.version, foods.items);
  log('foods', foodReport);
  const recipeReport = await applyBaseCatalog(new DynamoBaseCatalogLoadStore(client, table, RECIPE_PARTITION), recipes.version, recipes.items, 'recipeId');
  log('recipes', recipeReport);
  return { foods: foodReport, recipes: recipeReport };
};
