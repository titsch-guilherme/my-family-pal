// The shape of a line of a batch file, from the contract of the command that takes the same lines in its body.
import AdminSubmitCatalogBatch from '@mfp/contracts/nutrition/admin/commands/AdminSubmitCatalogBatch.v1.json' with { type: 'json' };
import { Ajv2020, type ErrorObject } from 'ajv/dist/2020.js';
import type { BatchLine, LineError } from '../../../domain/catalog-batch.ts';
import type { LineShape } from '../../../ports/catalog-batches.ts';

const validate = new Ajv2020({ strict: false, allErrors: true, verbose: true, multipleOfPrecision: 6 }).compile<BatchLine>(AdminSubmitCatalogBatch.properties.lines.items);

/** Most errors the contract answers for a line. */
const MAX_ERRORS = 20;

const errorOf = ({ keyword, instancePath, params, data }: ErrorObject): LineError => {
  const path = [...instancePath.split('/').slice(1), ...(keyword === 'required' ? [String(params.missingProperty)] : []), ...(keyword === 'additionalProperties' ? [String(params.additionalProperty)] : [])];
  // `/fields/values/kcal` is what the operators know as `values.kcal`.
  const field = (path[0] === 'fields' && path.length > 1 ? path.slice(1) : path).join('.').slice(0, 60) || null;
  if (field === 'op') return { code: keyword === 'required' ? 'required' : 'operation', field };
  if (keyword === 'required') return { code: 'required', field };
  return { code: keyword === 'minimum' && typeof data === 'number' && data < 0 ? 'negative' : 'invalid', field };
};

export const lineShape: LineShape = (content) => {
  if (validate(content)) return { line: content };
  const errors = (validate.errors ?? []).map(errorOf);
  // A union (`text or null`) fails once per option.
  const unique = [...new Map(errors.map((error) => [`${error.code}|${error.field}`, error])).values()];
  return { errors: unique.slice(0, MAX_ERRORS) };
};
