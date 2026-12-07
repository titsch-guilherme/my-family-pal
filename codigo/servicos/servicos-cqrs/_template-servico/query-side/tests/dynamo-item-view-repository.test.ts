import { ValidationError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoItemViewRepository } from '../src/adapters/outbound/dynamodb/dynamo-item-view-repository.ts';
import { encodePageToken } from '../src/application/page-token.ts';
import type { ItemView } from '../src/domain/item-view.ts';
import { FAMILY, OTHER_FAMILY } from './helpers.ts';

interface SentCommand {
  constructor: { name: string };
  input: Record<string, unknown>;
}

const fakeClient = (respond: (cmd: SentCommand) => unknown = () => ({})) => {
  const sent: SentCommand[] = [];
  return {
    sent,
    send: (command: unknown) => {
      sent.push(command as SentCommand);
      try {
        return Promise.resolve(respond(command as SentCommand));
      } catch (e) {
        return Promise.reject(e instanceof Error ? e : new Error(String(e)));
      }
    },
  };
};

const view: ItemView = {
  itemId: 'ITEM1',
  familyId: FAMILY,
  name: 'Arroz',
  quantity: 1,
  createdAt: '2026-12-07T12:00:00.000Z',
  version: 1,
  lastEventId: 'EVT1',
};

describe('DynamoItemViewRepository (client mockado)', () => {
  it('get usa PK=FAMILY#<familyId>, SK=ITEM#<id> e remove as chaves técnicas do resultado', async () => {
    const client = fakeClient(() => ({ Item: { PK: `FAMILY#${FAMILY}`, SK: 'ITEM#ITEM1', ...view } }));
    const repo = new DynamoItemViewRepository(client, 'mfp-dev-x-read');
    expect(await repo.get(FAMILY, 'ITEM1')).toEqual(view);
    expect(client.sent[0]!.input).toMatchObject({ TableName: 'mfp-dev-x-read', Key: { PK: `FAMILY#${FAMILY}`, SK: 'ITEM#ITEM1' } });
  });

  it('list consulta só a partição da família e devolve nextToken a partir de LastEvaluatedKey', async () => {
    const last = { PK: `FAMILY#${FAMILY}`, SK: 'ITEM#ITEM1' };
    const client = fakeClient(() => ({ Items: [{ ...last, ...view }], LastEvaluatedKey: last }));
    const repo = new DynamoItemViewRepository(client, 't');
    const page = await repo.list(FAMILY, { limit: 1 });
    expect(page.items).toEqual([view]);
    expect(page.nextToken).toBeTruthy();
    expect(client.sent[0]!.input).toMatchObject({
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
      ExpressionAttributeValues: { ':pk': `FAMILY#${FAMILY}`, ':sk': 'ITEM#' },
      Limit: 1,
    });

    // próxima página repassa o cursor como ExclusiveStartKey
    await repo.list(FAMILY, { limit: 1, nextToken: page.nextToken });
    expect(client.sent[1]!.input.ExclusiveStartKey).toEqual(last);
  });

  it('rejeita cursor de outra família ou malformado (nunca consulta)', async () => {
    const client = fakeClient();
    const repo = new DynamoItemViewRepository(client, 't');
    const foreign = encodePageToken({ PK: `FAMILY#${OTHER_FAMILY}`, SK: 'ITEM#X' });
    await expect(repo.list(FAMILY, { limit: 5, nextToken: foreign })).rejects.toBeInstanceOf(ValidationError);
    await expect(repo.list(FAMILY, { limit: 5, nextToken: '%%%' })).rejects.toBeInstanceOf(ValidationError);
    expect(client.sent).toHaveLength(0);
  });

  it('upsertIfNewer é condicional por versão e trata ConditionalCheckFailed como skipped', async () => {
    const client = fakeClient();
    const repo = new DynamoItemViewRepository(client, 't');
    expect(await repo.upsertIfNewer(view)).toBe('applied');
    expect(client.sent[0]!.input).toMatchObject({
      Item: { PK: `FAMILY#${FAMILY}`, SK: 'ITEM#ITEM1', version: 1 },
      ConditionExpression: 'attribute_not_exists(PK) OR #version < :version',
    });

    const stale = fakeClient(() => {
      throw Object.assign(new Error('x'), { name: 'ConditionalCheckFailedException' });
    });
    expect(await new DynamoItemViewRepository(stale, 't').upsertIfNewer(view)).toBe('skipped');

    const boom = fakeClient(() => {
      throw new Error('ProvisionedThroughputExceededException');
    });
    await expect(new DynamoItemViewRepository(boom, 't').upsertIfNewer(view)).rejects.toThrow('Provisioned');
  });
});
