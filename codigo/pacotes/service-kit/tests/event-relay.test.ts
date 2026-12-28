import type { PutEventsCommand } from '@aws-sdk/client-eventbridge';
import type { CloudEvent } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { createEventRelay, type EventBridgeClientLike } from '../src/event-relay.ts';

const event = (id: string): CloudEvent => ({ specversion: '1.0', id, source: 'mfp/servico-demo', type: 'mfp.demo.ThingCreated.v1', time: '2026-12-28T12:00:00.000Z', data: { id } }) as unknown as CloudEvent;

const setup = (send: EventBridgeClientLike['send']) => {
  const counted: unknown[][] = [];
  const relay = createEventRelay({ bus: 'mfp-test-bus', client: { send }, metrics: { count: (...args) => void counted.push(args), record() {} } });
  return { relay, counted };
};

describe('event relay of the commands (ADR-0019 §2)', () => {
  it('publishes the CloudEvent under the direct type, in batches of ten', async () => {
    const sent: PutEventsCommand[] = [];
    const { relay, counted } = setup(async (command) => (sent.push(command), {}));
    const events = Array.from({ length: 11 }, (_, i) => event(`E${i}`));
    await relay.publish(events);
    expect(sent.map(({ input }) => input.Entries?.length)).toEqual([10, 1]);
    expect(sent[0]?.input.Entries?.[0]).toEqual({ EventBusName: 'mfp-test-bus', Source: 'mfp/servico-demo', DetailType: 'direct.mfp.demo.ThingCreated.v1', Detail: JSON.stringify(events[0]) });
    expect(counted).toEqual([]);
  });

  it('sends nothing when the command changed nothing', async () => {
    const { relay } = setup(() => Promise.reject(new Error('not expected')));
    await relay.publish([]);
  });

  it('never fails the command: a refused entry and a bus out of reach are only counted', async () => {
    const refused = setup(async () => ({ FailedEntryCount: 1 }));
    await refused.relay.publish([event('E1'), event('E2')]);
    expect(refused.counted).toEqual([['EventRelayFailed', { reason: 'refused' }, 1]]);

    const down = setup(() => Promise.reject(Object.assign(new Error('down'), { name: 'TimeoutError' })));
    await down.relay.publish([event('E1'), event('E2')]);
    expect(down.counted).toEqual([['EventRelayFailed', { reason: 'TimeoutError' }, 2]]);
  });

  it('gives up on a bus that does not answer, since the person waits for the command', async () => {
    const { relay, counted } = setup((_, { abortSignal }) => new Promise((_resolve, reject) => abortSignal.addEventListener('abort', () => reject(abortSignal.reason))));
    const start = Date.now();
    await relay.publish([event('E1')]);
    expect(Date.now() - start).toBeLessThan(2_000);
    expect(counted).toEqual([['EventRelayFailed', { reason: 'TimeoutError' }, 1]]);
  });
});
