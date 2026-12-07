import type { JsonSchema } from '@mfp/service-kit';

/**
 * JSON Schema das queries (query string). Fonte: `codigo/contratos/<servico>/queries/*.json` (ADR-0018);
 * substitua estas cópias pelos arquivos publicados quando existirem.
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
  'x-assistant': { exposed: true, tool: 'get_item', description: 'Obtém um item da família.' },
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
  'x-assistant': { exposed: true, tool: 'list_items', description: 'Lista os itens da família.' },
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
