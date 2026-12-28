// ADR-0078 (DEC-900): the read scopes of the nutrition queries cover every query contract, and each contract takes the
// params the scope relies on: `versions` always, `minVersion` and the item param for one item.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMMAND_SIDE_QUERIES, NUTRITION_READ_SCOPES, nutritionReadScope } from '../nutrition/read-scopes.ts';

const DIR = new URL('../nutrition/queries/', import.meta.url);
type Contract = { title: string; 'x-contract'?: { status?: string }; properties: { params: { properties: Record<string, unknown> } } };
const contracts = readdirSync(DIR)
  .filter((file) => file.endsWith('.json'))
  .map((file) => JSON.parse(readFileSync(new URL(file, DIR), 'utf8')) as Contract)
  // A contract still in review (`x-contract.status: "proposed"`) has no route yet: its scope enters read-scopes.json
  // together with the route in servico-alimentacao, when the status is removed.
  .filter((contract) => contract['x-contract']?.status !== 'proposed');

describe('ADR-0078 escopos de leitura das queries da alimentação (DEC-900)', () => {
  it('[ADR-0078] uma entrada por contrato de query, e nenhuma a mais', () => {
    // A query of the command side does not read the projection (ADR-0092).
    expect([...Object.keys(NUTRITION_READ_SCOPES), ...COMMAND_SIDE_QUERIES].sort()).toEqual(contracts.map((c) => c.title).sort());
  });

  it.each(contracts.map((c) => [c.title, c] as const))('[ADR-0078] %s aceita os parâmetros de que o escopo depende', (title, contract) => {
    const params = contract.properties.params.properties;
    const scope = nutritionReadScope(title);
    // Every query takes `versions` (a client sends the same list to all); one that reads nothing a command writes ignores it.
    expect(params).toHaveProperty('versions');
    expect('minVersion' in params).toBe(scope.item !== undefined);
    if (scope.item) {
      expect(params).toHaveProperty(scope.item.param);
      expect(scope.kinds).toContain(scope.item.kind);
    }
  });

  it('[ADR-0078] só tipos de documento da alimentação, sem repetir', () => {
    const KINDS = ['food', 'entry', 'targets', 'restrictions', 'favorite', 'recipe', 'menu', 'guide', 'foodmeals', 'dailyfoods', 'menuwarnings', 'shopping'];
    for (const scope of Object.values(NUTRITION_READ_SCOPES)) {
      for (const kind of scope.kinds) expect(KINDS).toContain(kind);
      expect(new Set(scope.kinds).size).toBe(scope.kinds.length);
    }
  });

  it('[ADR-0078] nome fora da tabela não espera nada', () => {
    expect(nutritionReadScope('Unknown').kinds).toEqual([]);
  });
});
