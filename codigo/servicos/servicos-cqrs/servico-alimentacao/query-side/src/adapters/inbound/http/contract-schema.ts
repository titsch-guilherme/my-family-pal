import type { JsonSchema } from '@mfp/service-kit';

/**
 * Body schema of a route from the published contract (`codigo/contratos/nutrition`, ADR-0018). The contracts are
 * JSON Schema 2020-12 restricted to keywords Fastify's Ajv also validates; the identification keywords (`$schema`,
 * `$id`) and the documentation extensions `x-contract` and `x-result` are dropped, `x-assistant` stays (known to the kit).
 */
export const routeSchema = (contract: Readonly<Record<string, unknown>>): JsonSchema => {
  const { $schema: _schema, $id: _id, 'x-contract': _contract, 'x-result': _result, ...schema } = contract;
  return schema;
};
