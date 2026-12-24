// ADR-0078 (DEC-900): the read scopes of the health queries cover every query contract, and each contract takes the
// params the scope relies on: `versions` always, `minVersion` and the item param for one item.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HEALTH_READ_SCOPES, healthReadScope } from '../health/read-scopes.ts';

const DIR = new URL('../health/queries/', import.meta.url);
type Contract = { title: string; 'x-contract'?: { status?: string }; properties: { params: { properties: Record<string, unknown> } } };
const all = readdirSync(DIR)
  .filter((file) => file.endsWith('.json'))
  .map((file) => JSON.parse(readFileSync(new URL(file, DIR), 'utf8')) as Contract);
// A contract still in review (`x-contract.status: "proposed"`) has no route yet: its scope is in read-scopes.json at the
// latest with the route in servico-saude, when the status is removed. It may come before, with the copy of the Android app.
const contracts = all.filter((contract) => contract['x-contract']?.status !== 'proposed' || contract.title in HEALTH_READ_SCOPES);

describe('ADR-0078 escopos de leitura das queries da saúde (DEC-900)', () => {
  it('[ADR-0078] uma entrada por contrato de query, e nenhuma a mais', () => {
    expect(Object.keys(HEALTH_READ_SCOPES).sort()).toEqual(contracts.map((c) => c.title).sort());
  });

  it.each(contracts.map((c) => [c.title, c] as const))('[ADR-0078] %s aceita os parâmetros de que o escopo depende', (title, contract) => {
    const params = contract.properties.params.properties;
    const scope = healthReadScope(title);
    // Every query takes `versions` (a client sends the same list to all); one that reads the write side ignores it.
    expect(params).toHaveProperty('versions');
    expect('minVersion' in params).toBe(scope.item !== undefined);
    if (scope.item) {
      expect(params).toHaveProperty(scope.item.param);
      expect(scope.kinds).toContain(scope.item.kind);
    }
  });

  it('[ADR-0078] só tipos de documento da saúde, sem repetir', () => {
    const KINDS = ['exercise', 'workout', 'plan', 'session', 'goal', 'entry', 'assessment', 'profile', 'video', 'trainingdefaults'];
    for (const scope of Object.values(HEALTH_READ_SCOPES)) {
      for (const kind of scope.kinds) expect(KINDS).toContain(kind);
      expect(new Set(scope.kinds).size).toBe(scope.kinds.length);
    }
  });

  it('[ADR-0078] nome fora da tabela não espera nada', () => {
    expect(healthReadScope('Unknown').kinds).toEqual([]);
  });
});
