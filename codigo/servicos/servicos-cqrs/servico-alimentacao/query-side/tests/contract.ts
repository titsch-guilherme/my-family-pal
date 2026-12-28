import { Ajv2020 } from 'ajv/dist/2020.js';
import { expect } from 'vitest';

/** The answer fits the `result` of its published contract. */
export const expectResult = (contract: { readonly properties: { readonly result: object } }, body: unknown): void => {
  const ajv = new Ajv2020({ strict: false, validateFormats: false, multipleOfPrecision: 6 });
  expect(ajv.validate(contract.properties.result, body), JSON.stringify(ajv.errors)).toBe(true);
};
