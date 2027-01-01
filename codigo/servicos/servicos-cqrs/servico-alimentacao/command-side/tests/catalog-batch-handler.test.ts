import { createWorker } from '@mfp/service-kit';
import { describe, expect, it, vi } from 'vitest';
import { createCatalogBatchHandler, MAX_RECEIVES } from '../src/adapters/inbound/sqs/catalog-batch-handler.ts';
import type { CatalogBatchWorker } from '../src/application/catalog-batch-worker.ts';

describe('queue of the catalog batches', () => {
  it('a slice that fails goes back, is counted for the alarm and is given up at the last delivery (ADR-0073)', async () => {
    const lines: string[] = [];
    const worker = createWorker({ service: 'test', side: 'command', env: 'test', stream: { write: (line: string) => void lines.push(line) } });
    const giveUp = vi.fn(() => Promise.resolve());
    const run = ({ from }: { readonly from: number }) => (from === 0 ? Promise.resolve() : Promise.reject(new Error('x')));
    const handler = createCatalogBatchHandler({ run, giveUp } as unknown as CatalogBatchWorker, worker);
    const record = (messageId: string, from: number, deliveries: number) => ({
      messageId,
      body: JSON.stringify({ batchId: 'B1', phase: 'check', from, correlationId: 'c', traceparent: '' }),
      attributes: { ApproximateReceiveCount: String(deliveries) },
    });
    const failed = await handler({ Records: [record('1', 0, 1), record('2', 50, 1), record('3', 100, MAX_RECEIVES)] });
    expect(failed).toEqual({ batchItemFailures: [{ itemIdentifier: '2' }, { itemIdentifier: '3' }] });
    expect(lines.filter((line) => line.includes('"EventFailed":1'))).toHaveLength(2);
    expect(giveUp).toHaveBeenCalledTimes(1);
  });
});
