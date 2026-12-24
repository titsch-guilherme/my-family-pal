import { readFileSync } from 'node:fs';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { OUTPUT, contractPaths, generate } from '../scripts/generate-tools.ts';
import { implementedOperations } from '../scripts/implemented-operations.ts';
import { outputSchemaOf } from '../src/domain/answer.ts';
import type { AdminContract } from '../src/domain/contract.ts';
import { toolsFrom } from '../src/domain/tool.ts';
import { call, connect, contracts, fakeApi, samples, testApp, tools } from './helpers.ts';

const operations = tools.flatMap((tool) => Object.values(tool.operations));
const DASHBOARD_ONLY = ['backoffice/AdminApproveActionRequest', 'backoffice/AdminGetActionRequest'];
const readContract = (path: string) => JSON.parse(readFileSync(new URL(`../../../contratos/${path}`, import.meta.url), 'utf8')) as AdminContract;

describe('parity with the management API', () => {
  it('[RF-BKO-MCP-002] C01 has one tool for each administrative operation of the contracts folder', () => {
    const all = contractPaths().map((path) => ({ id: `${path.split('/')[0]}/${readContract(path).title}`, tool: readContract(path)['x-mcp'].tool }));
    const inFolder = all.filter(({ tool }) => tool !== null).map(({ id }) => id);
    expect(inFolder.length).toBeGreaterThan(80);
    expect(operations.map(({ id }) => id).toSorted()).toEqual(inFolder.toSorted());
    // An AI client may not approve its own request (RN-BKO-MCP-002): no other operation is left out.
    expect(all.filter(({ tool }) => tool === null).map(({ id }) => id).toSorted()).toEqual(DASHBOARD_ONLY);
  });

  it('[RF-BKO-MCP-002] C02 fails when the generated list is behind the contracts (pnpm generate:tools)', () => {
    expect(readFileSync(OUTPUT, 'utf8')).toBe(generate());
  });

  it('[RF-BKO-MCP-002] C02 refuses a contract without a tool name', () => {
    const [contract] = contracts as [AdminContract];
    expect(() => toolsFrom([{ ...contract, 'x-mcp': { ...contract['x-mcp'], tool: '' } }])).toThrow(/invalid tool name/);
  });

  it('[RF-BKO-MCP-002] C01 takes the parameters of the contract, and never lets the model choose the step', () => {
    for (const contract of contracts.filter((c) => c['x-mcp'].tool !== null)) {
      const tool = tools.find(({ operations: own }) => Object.values(own).some(({ id }) => id === `${contract['x-contract'].service}/${contract.title}`));
      const source = (contract['x-contract'].route.startsWith('GET') ? contract.properties.params?.properties : contract.properties) as Record<string, unknown>;
      const names = Object.keys(source).filter((name) => name !== 'dryRun');
      const inputs = Object.keys(tool?.inputSchema.properties ?? {});
      expect(inputs, contract.title).toEqual(expect.arrayContaining(names));
      expect(inputs, contract.title).not.toContain('dryRun');
    }
  });

  it('has schemas that a client can compile, with an object at the root and no condition there', () => {
    const ajv = new Ajv2020({ strict: false, validateFormats: false });
    for (const tool of tools) {
      expect(tool.inputSchema.type).toBe('object');
      for (const key of ['if', 'then', 'else', 'oneOf', 'anyOf', 'allOf']) expect(tool.inputSchema, tool.name).not.toHaveProperty(key);
      expect(() => ajv.compile(tool.inputSchema), tool.name).not.toThrow();
      expect(() => ajv.compile(outputSchemaOf(tool)), tool.name).not.toThrow();
    }
  });

  it('keeps lists and objects of a query out of the URL, except for a list of codes', () => {
    for (const contract of contracts.filter(({ properties }) => properties.params)) {
      const { headerParams, route } = contract['x-contract'];
      for (const [name, schema] of Object.entries((contract.properties.params as { properties: Record<string, { type?: string; items?: { type?: string } }> }).properties)) {
        if (headerParams?.params.includes(name)) continue;
        expect(schema.type === 'array' ? schema.items?.type : schema.type, `${route}: ${name}`).toMatch(/^(string|integer|number|boolean)$/);
      }
    }
  });

  it('[RF-BKO-MCP-006] C03 has a page of at most 100 items and a cursor in every answer that goes on', () => {
    const paged = tools.filter(({ resultSchema }) => 'nextCursor' in ((resultSchema?.properties as object | undefined) ?? {}));
    expect(paged.length).toBeGreaterThan(5);
    for (const tool of paged) {
      expect(Object.keys(tool.inputSchema.properties), tool.name).toContain('cursor');
      expect(tool.description, tool.name).toContain('nextCursor');
    }
    const lists = tools.flatMap(({ name, resultSchema }) =>
      Object.entries((resultSchema?.properties ?? {}) as Record<string, { type?: string; maxItems?: number }>).flatMap(([field, { type, maxItems = Infinity }]) =>
        type === 'array' && maxItems > 100 ? [`${name}.${field}`] : [],
      ),
    );
    // Contracts to correct (DIV-1461): the list gets shorter, never longer.
    const known = [
      'get_assistant_usage_settings.exceptions',
      'get_base_food.history',
      'list_assistant_controls.alerts',
      'list_assistant_controls.confirmationOverrides',
      'list_assistant_controls.pauses',
      'list_assistant_controls.tools',
    ];
    expect(lists.filter((list) => !known.includes(list))).toEqual([]);
  });

  it('[RF-BKO-MCP-002] C01 gives the approved sample answers as the API sent them', async () => {
    const [name, cases] = ['AdminListOperators', samples.AdminListOperators ?? []] as const;
    expect(cases.length).toBeGreaterThan(0);
    for (const sample of cases) {
      const client = await connect(testApp({ api: fakeApi({ [name]: () => ({ body: sample.result }) }).client }), { roles: ['platform-admin'] });
      // The client checks the answer against the schema of the tool.
      await client.listTools();
      expect((await call(client, 'list_operators', sample.params)).structuredContent).toMatchObject({ kind: 'result', data: sample.result });
    }
  });

  it('only lists, outside the local environment, tools whose operation has a service (ADR-0067)', () => {
    const implemented = implementedOperations();
    expect(implemented).toContain('backoffice/AdminGetMyOperator');
    const available = toolsFrom(contracts, (id) => implemented.includes(id));
    expect(available.flatMap((tool) => Object.values(tool.operations).map(({ id }) => id)).toSorted()).toEqual(implemented.filter((id) => !DASHBOARD_ONLY.includes(id)));
  });
});
