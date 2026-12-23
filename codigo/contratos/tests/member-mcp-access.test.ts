// Member MCP access (ADR-0084): what the app and the operators see, and one member per call.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

type Schema = { properties: Record<string, Record<string, unknown>>; 'x-admin'?: Record<string, unknown> };
const load = (path: string) => JSON.parse(readFileSync(fileURLToPath(new URL(`../family/${path}.v1.json`, import.meta.url)), 'utf8')) as Schema;
const compile = (schema: object) => {
  const ajv = new Ajv2020({ strict: false });
  (addFormats as unknown as (a: Ajv2020) => void)(ajv);
  return ajv.compile(schema);
};

describe('GetMyMcpAccess', () => {
  const valid = compile(load('queries/GetMyMcpAccess').properties.result!);
  const granted = { access: 'granted', serverUrl: 'https://my-family-pal.com/mcp', notice: { currentVersion: 1 }, clients: [] };

  it('(RF-IA-MCP-002) a member who was not granted gets the status alone', () => {
    expect(valid({ access: 'not_granted' })).toBe(true);
  });

  it('(RF-IA-MCP-003) a granted member gets the address, the notice and the clients', () => {
    expect(valid(granted)).toBe(true);
    expect(valid({ access: 'granted' })).toBe(false);
  });

  it('(RF-IA-MCP-007) a client that was never used has no last use', () => {
    const client = { connectionId: 'c1', name: 'Claude', connectedAt: '2026-12-05T14:06:00Z' };
    expect(valid({ ...granted, clients: [client, { ...client, lastUsedAt: '2026-12-08T12:40:00Z' }] })).toBe(true);
  });
});

describe('operator commands', () => {
  const grant = load('admin/commands/AdminGrantMemberMcpAccess');
  const revoke = load('admin/commands/AdminRevokeMemberMcpAccess');

  it('(RF-BKO-MCPMEM-001) target exactly one member, never a family or a list', () => {
    const target = { reason: { category: 'other', text: 'beta' }, dryRun: true, familyId: 'f1' };
    for (const schema of [grant, revoke]) {
      const valid = compile(schema);
      expect(valid({ ...target, memberId: 'm1' })).toBe(true);
      expect(valid(target)).toBe(false);
      expect(valid({ ...target, memberId: ['m1', 'm2'] })).toBe(false);
    }
  });

  it('(RF-BKO-MCPMEM-002) granting asks for a recent passkey, revoking does not, and only the platform admin does either', () => {
    expect(grant['x-admin']).toMatchObject({ recentPasskey: true, roles: ['platform-admin'] });
    expect(revoke['x-admin']).toMatchObject({ recentPasskey: false, roles: ['platform-admin'] });
  });
});
