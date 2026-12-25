import type { OperatorAccounts } from '@mfp/admin-kit';
import { DEV_CLAIMS_HEADER, LOCAL_OPERATORS, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { ulid } from '@mfp/service-kit';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { expect } from 'vitest';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { FAMILY, NOW, makeHarness, queryUrl, testConfig } from './helpers.ts';

export const REASON = { category: 'support', text: 'Caso 4821' };

/** The local team has no one who only reads. */
const operators: OperatorAccounts = {
  ofAccount: async (id) => (id === 'leo' ? { ...LOCAL_OPERATORS[0]!, operatorId: 'leo', name: 'Leo', roles: ['read-only'] } : localOperatorAccounts.ofAccount(id)),
};

interface QueryContract {
  readonly title: string;
  readonly properties: { readonly result: object };
}

/** The families' app and the operators' app over the same projections; every answer is checked against its contract. */
export const makeAdminHarness = async () => {
  const h = await makeHarness();
  const ajv = new Ajv2020({ strict: false, validateFormats: false, multipleOfPrecision: 6 });
  const trail = new MemoryAuditWriter();
  const app = buildAdminApp({
    config: testConfig,
    views: h.views,
    baseCatalog: new MemoryBaseCatalog(seedBaseFoods()),
    admin: { claims: headerClaims, operators, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock: { now: () => new Date(NOW) }, ids: { next: () => ulid() } },
  });
  const ask = async (contract: QueryContract, params: Record<string, string>, { as = 'leo', reason = REASON as object | null } = {}) => {
    const answer = await app.inject({
      method: 'GET',
      url: queryUrl(contract.title, { familyId: FAMILY, ...params }),
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, NOW), ...(reason ? { 'x-mfp-admin-params': Buffer.from(JSON.stringify({ reason })).toString('base64url') } : {}) },
    });
    const body = answer.json();
    if (answer.statusCode === 200) expect(ajv.validate(contract.properties.result, body), JSON.stringify(ajv.errors)).toBe(true);
    return { status: answer.statusCode, body };
  };
  return { ...h, ask, trail };
};
