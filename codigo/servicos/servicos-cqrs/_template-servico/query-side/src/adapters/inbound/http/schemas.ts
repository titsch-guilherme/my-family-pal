import type { JsonSchema } from '@mfp/service-kit';

/**
 * JSON Schema of the queries (query string). Source: `codigo/contratos/<servico>/queries/*.json` (ADR-0018);
 * replace these copies with the published files when they exist.
 */
export const getItemQuerySchema: JsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['familyId', 'itemId'],
  properties: {
    familyId: { type: 'string', minLength: 1, maxLength: 64 },
    itemId: { type: 'string', minLength: 1, maxLength: 64 },
    minVersion: { type: 'integer', minimum: 1 },
  },
  'x-assistant': { exposed: true, tool: 'get_item', description: 'Gets a family item.' },
};

export const listItemsQuerySchema: JsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['familyId'],
  properties: {
    familyId: { type: 'string', minLength: 1, maxLength: 64 },
    limit: { type: 'integer', minimum: 1, maximum: 100 },
    nextToken: { type: 'string', minLength: 1, maxLength: 1024 },
  },
  'x-assistant': { exposed: true, tool: 'list_items', description: "Lists the family's items." },
};

export interface GetItemParams {
  readonly familyId: string;
  readonly itemId: string;
  readonly minVersion?: number;
}

export interface ListItemsParams {
  readonly familyId: string;
  readonly limit?: number;
  readonly nextToken?: string;
}
