import type { CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';
import { DeleteUserPoolClientCommand, DescribeUserPoolClientCommand, ListUserPoolClientsCommand, ResourceNotFoundException } from '@aws-sdk/client-cognito-identity-provider';
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it } from 'vitest';
import { CognitoClientRegistry } from '../src/adapters/outbound/auth/cognito-client-registry.ts';
import { DynamoClientUses } from '../src/adapters/outbound/dynamodb/dynamo-client-uses.ts';
import { removeUnusedClients } from '../src/application/remove-unused-clients.ts';

const POOL = 'us-east-1_example';
const DAY = 24 * 60 * 60 * 1_000;
const NOW = new Date('2026-12-28T15:00:00.000Z');
const daysAgo = (days: number): Date => new Date(NOW.getTime() - days * DAY);

type Client = { readonly type: 'DCR' | 'REGULAR'; readonly at: Date };

/** The pool, two clients a page, with an empty page in the middle as the filter of Cognito may give. */
const poolOf = (clients: Record<string, Client>, broken: readonly string[] = []) => {
  const left = new Map(Object.entries(clients));
  const pages = [Object.keys(clients).slice(0, 2), [], Object.keys(clients).slice(2)];
  const send = async (command: unknown): Promise<unknown> => {
    if (command instanceof ListUserPoolClientsCommand) {
      expect(command.input).toMatchObject({ UserPoolId: POOL, ClientType: 'DCR' });
      const at = Number(command.input.NextToken ?? 0);
      return { UserPoolClients: pages[at]!.map((ClientId) => ({ ClientId })), NextToken: at < 2 ? String(at + 1) : undefined };
    }
    if (command instanceof DescribeUserPoolClientCommand) {
      const client = left.get(command.input.ClientId!);
      if (!client) throw new ResourceNotFoundException({ message: 'gone', $metadata: {} });
      return { UserPoolClient: { ClientType: client.type, CreationDate: client.at } };
    }
    if (command instanceof DeleteUserPoolClientCommand) {
      if (broken.includes(command.input.ClientId!)) throw new Error('throttled');
      left.delete(command.input.ClientId!);
      return {};
    }
    throw new Error('Unknown command.');
  };
  return { left, registry: new CognitoClientRegistry({ send: send as CognitoIdentityProviderClient['send'] }, POOL) };
};

const usesOf = () => {
  const items = new Map<string, Record<string, unknown>>();
  return new DynamoClientUses(
    {
      send: async (command: unknown) => {
        if (command instanceof PutCommand) return void items.set(String(command.input.Item?.PK), command.input.Item!);
        if (command instanceof GetCommand) return { Item: items.get(String(command.input.Key?.PK)) };
        throw new Error('Unknown command.');
      },
    },
    'table',
  );
};

const pace = { now: () => NOW, pause: async () => {}, endsAt: new Date(NOW.getTime() + 60_000) };

describe('clients that nobody uses (ADR-0093)', () => {
  it('removes the ones never used two days after the registration, and the ones not used for ninety days', async () => {
    const { left, registry } = poolOf({ new: { type: 'DCR', at: daysAgo(1) }, abandoned: { type: 'DCR', at: daysAgo(3) }, inUse: { type: 'DCR', at: daysAgo(200) }, forgotten: { type: 'DCR', at: daysAgo(200) } });
    const uses = usesOf();
    await uses.mark('inUse', daysAgo(89));
    await uses.mark('forgotten', daysAgo(91));
    expect(await removeUnusedClients(registry, uses, pace)).toEqual({ checked: 4, removed: 2, failed: 0, finished: true });
    expect([...left.keys()]).toEqual(['new', 'inUse']);
  });

  it('never removes a client that did not register itself, even if Cognito lists it', async () => {
    const { left, registry } = poolOf({ 'web-app': { type: 'REGULAR', at: daysAgo(400) } });
    expect(await removeUnusedClients(registry, usesOf(), pace)).toMatchObject({ checked: 1, removed: 0 });
    expect(left.has('web-app')).toBe(true);
  });

  it('removes nothing when it cannot know who is in use, and goes on when one removal fails', async () => {
    const clients = { a: { type: 'DCR', at: daysAgo(3) }, b: { type: 'DCR', at: daysAgo(3) } } as const;
    const blind = poolOf(clients);
    await expect(removeUnusedClients(blind.registry, { mark: async () => {}, isInUse: () => Promise.reject(new Error('down')) }, pace)).rejects.toThrow('down');
    expect(blind.left.size).toBe(2);
    const { left, registry } = poolOf(clients, ['a']);
    expect(await removeUnusedClients(registry, usesOf(), pace)).toEqual({ checked: 2, removed: 1, failed: 1, finished: true });
    expect([...left.keys()]).toEqual(['a']);
  });

  it('stops when its time is over, and says so', async () => {
    const { left, registry } = poolOf({ a: { type: 'DCR', at: daysAgo(3) } });
    expect(await removeUnusedClients(registry, usesOf(), { ...pace, endsAt: NOW })).toEqual({ checked: 0, removed: 0, failed: 0, finished: false });
    expect(left.size).toBe(1);
  });
});
