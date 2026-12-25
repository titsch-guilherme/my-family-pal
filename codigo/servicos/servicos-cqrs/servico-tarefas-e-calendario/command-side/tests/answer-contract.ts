// Checks every answer of a test against the published contract: `CommandAccepted.result` follows the command's
// `x-result` exactly (additionalProperties false), and a command without `x-result` answers no `result`.
import { readdirSync, readFileSync } from 'node:fs';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { expect } from 'vitest';

const COMMANDS = new URL('../../../../../contratos/planner/commands/', import.meta.url);

const ajv = new Ajv2020({ strict: false, allErrors: true });
(addFormats as unknown as (a: Ajv2020) => void)(ajv);

const validators = new Map(
  readdirSync(COMMANDS).map((file) => {
    const contract = JSON.parse(readFileSync(new URL(file, COMMANDS), 'utf8')) as { title: string; 'x-result'?: object };
    return [contract.title, contract['x-result'] ? ajv.compile(contract['x-result']) : null] as const;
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
