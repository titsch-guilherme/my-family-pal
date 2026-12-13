import type { JsonSchema } from '@mfp/service-kit';

/**
 * JSON Schema of the `CreateItem` command, validated by Fastify's native Ajv (ADR-0018: JSON Schema is the
 * source of the contracts). When `codigo/contratos/<servico>/commands/CreateItem.json` exists, import it
 * here (`import schema from '...json' with { type: 'json' }`) and delete this copy; the contract test
 * compares the schema with the published contract.
 */
export const createItemBodySchema: JsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['familyId', 'name'],
  properties: {
    familyId: { type: 'string', minLength: 1, maxLength: 64 },
    name: { type: 'string', minLength: 1, maxLength: 80 },
    quantity: { type: 'integer', minimum: 1, maximum: 1000 },
  },
  'x-assistant': {
    exposed: true,
    tool: 'create_item',
    confirmation: 'none',
    description: "Creates an item in the user's family.",
  },
};

export interface CreateItemBody {
  readonly familyId: string;
  readonly name: string;
  readonly quantity?: number;
}
