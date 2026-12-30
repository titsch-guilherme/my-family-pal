import type { DescribeUserPoolClientCommand } from '@aws-sdk/client-cognito-identity-provider';
import { describe, expect, it } from 'vitest';
import { createAppClients } from '../src/adapters/outbound/cognito/app-clients.ts';

const POOL = 'us-east-1_example';
const cognito = (client: unknown) => {
  const asked: unknown[] = [];
  return { asked, send: (async (command: DescribeUserPoolClientCommand) => (asked.push(command.input), { UserPoolClient: client })) as never };
};

describe('clients of the apps (ADR-0093)', () => {
  it('[RF-IA-MCP-002] O token não leva dados pessoais: the parameter says who is an app, with no question to Cognito', async () => {
    const pool = cognito(undefined);
    const isApp = createAppClients(async () => 'web-id,android-id,ios-id', pool);
    expect(await Promise.all(['web-id', 'ios-id', 'dcr_1', ''].map((id) => isApp(POOL, id)))).toEqual([true, true, false, false]);
    expect(pool.asked).toEqual([]);
  });

  it('[RF-IA-MCP-002] O token não leva dados pessoais: before the parameter is there, only a client of ours with the name of an app is one', async () => {
    const isApp = (client: unknown) => createAppClients(async () => undefined, cognito(client))(POOL, 'some-id');
    expect(await isApp({ ClientName: 'web-app', ClientType: 'REGULAR' })).toBe(true);
    expect(await isApp({ ClientName: 'web-app', ClientType: 'DCR' })).toBe(false);
    expect(await isApp({ ClientName: 'mcp-e2e', ClientType: 'REGULAR' })).toBe(false);
    await expect(isApp({ ClientName: 'web-app' })).rejects.toThrow('unknown type');
    await expect(isApp(undefined)).rejects.toThrow('unknown type');
  });

  it('[RF-IA-MCP-002] with the parameter unreadable for another reason, nobody gets a token', async () => {
    const pool = cognito({ ClientName: 'web-app', ClientType: 'REGULAR' });
    await expect(createAppClients(() => Promise.reject(new Error('denied')), pool)(POOL, 'web-id')).rejects.toThrow('denied');
    expect(pool.asked).toEqual([]);
  });
});
