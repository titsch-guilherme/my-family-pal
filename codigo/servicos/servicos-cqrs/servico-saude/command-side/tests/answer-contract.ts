// Checks every answer of a test against the published contract: `CommandAccepted.result` follows the command's
// `x-result` exactly (additionalProperties false), and a command without `x-result` answers no `result`.
import { readdirSync, readFileSync } from 'node:fs';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { expect } from 'vitest';

const COMMANDS = new URL('../../../../../contratos/health/commands/', import.meta.url);

/** `multipleOf` is left out: Ajv compares it exactly and the service rounds decimals (see contract-schema.ts). */
const withoutMultipleOf = (schema: unknown): unknown => {
  if (Array.isArray(schema)) return schema.map(withoutMultipleOf);
  if (schema === null || typeof schema !== 'object') return schema;
  return Object.fromEntries(Object.entries(schema).filter(([key]) => key !== 'multipleOf').map(([key, value]) => [key, withoutMultipleOf(value)]));
};

const ajv = new Ajv2020({ strict: false, allErrors: true, multipleOfPrecision: 6 });
(addFormats as unknown as (a: Ajv2020) => void)(ajv);

const validators = new Map(
  readdirSync(COMMANDS).map((file) => {
    const contract = JSON.parse(readFileSync(new URL(file, COMMANDS), 'utf8')) as { title: string; 'x-result'?: object };
    return [contract.title, contract['x-result'] ? ajv.compile(withoutMultipleOf(contract['x-result']) as object) : null] as const;
  }),
);

export const expectAnswerFollowsContract = (name: string, body: { result?: unknown }): void => {
  const validate = validators.get(name);
  expect(validate, `${name}: contrato não encontrado`).not.toBeUndefined();
  if (!validate) {
    expect(body.result, `${name}: o contrato não tem x-result, a resposta não traz result`).toBeUndefined();
    return;
  }
  const ok = validate(body.result);
  expect(ok, `${name}: result fora do x-result: ${JSON.stringify(validate.errors)} em ${JSON.stringify(body.result)}`).toBe(true);
};
