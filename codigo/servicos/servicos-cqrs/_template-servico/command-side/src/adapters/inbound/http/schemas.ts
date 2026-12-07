import type { JsonSchema } from '@mfp/service-kit';

/**
 * JSON Schema do command `CreateItem`, validado pelo Ajv nativo do Fastify (ADR-0018: JSON Schema é a
 * fonte dos contratos). Quando existir `codigo/contratos/<servico>/commands/CreateItem.json`, importe-o
 * aqui (`import schema from '...json' with { type: 'json' }`) e apague esta cópia; o teste de contrato
 * compara o schema com o contrato publicado.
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
    description: 'Cria um item na família do usuário.',
  },
};

export interface CreateItemBody {
  readonly familyId: string;
  readonly name: string;
  readonly quantity?: number;
}
