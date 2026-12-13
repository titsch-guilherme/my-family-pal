import type { JsonSchema } from '@mfp/service-kit';
import { ValidationError } from '@mfp/service-kit/errors';

type Schema = Readonly<Record<string, unknown>>;

/**
 * Removes `multipleOf` from a schema (recursively). The kit's Ajv compares `value / multipleOf` exactly, so decimal
 * values such as 78.1 kg (78.1 / 0.01 = 7809.999…) are wrongly refused; the rule is checked by `checkMultipleOf`
 * with a tolerance instead (the contract keeps the keyword).
 */
const withoutMultipleOf = (schema: unknown): unknown => {
  if (Array.isArray(schema)) return schema.map(withoutMultipleOf);
  if (schema === null || typeof schema !== 'object') return schema;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(schema)) if (key !== 'multipleOf') out[key] = withoutMultipleOf(value);
  return out;
};

/**
 * Body schema of a route from the published contract (`codigo/contratos/health`, ADR-0018). The identification
 * keywords (`$schema`, `$id`) and the documentation extensions `x-contract` and `x-result` (shape of the answer) are
 * dropped, `x-assistant` stays.
 */
export const routeSchema = (contract: Schema): JsonSchema => {
  const { $schema: _schema, $id: _id, 'x-contract': _contract, 'x-result': _result, ...schema } = contract;
  return withoutMultipleOf(schema) as JsonSchema;
};

const isMultiple = (value: number, step: number): boolean => {
  const ratio = value / step;
  return Math.abs(ratio - Math.round(ratio)) < 1e-6;
};

/** `multipleOf` of the contract checked with a floating-point tolerance (400, like the other contract errors). */
export const checkMultipleOf = (schema: unknown, value: unknown, pointer = ''): void => {
  if (schema === null || typeof schema !== 'object' || value === null || value === undefined) return;
  const s = schema as Schema;
  if (typeof value === 'number' && typeof s.multipleOf === 'number' && !isMultiple(value, s.multipleOf)) {
    throw new ValidationError('O corpo ou os parâmetros não atendem ao contrato.', [
      { pointer: pointer || '/', detail: `must be multiple of ${s.multipleOf}` },
    ]);
  }
  if (Array.isArray(value) && s.items) value.forEach((item, i) => checkMultipleOf(s.items, item, `${pointer}/${i}`));
  if (typeof value === 'object' && !Array.isArray(value) && s.properties && typeof s.properties === 'object') {
    for (const [key, child] of Object.entries(s.properties as Schema)) checkMultipleOf(child, (value as Record<string, unknown>)[key], `${pointer}/${key}`);
  }
};
