// The operators' commands on the batches of the base catalog (RF-BKO-CATBASE-002, -003, -007; ADR-0061 item 6). They answer at
// once: the worker (catalog-batch-worker.ts) goes through the lines.
import type { AdminCommand, CommandCall, Reason, Session } from '@mfp/admin-kit/core';
import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import type { BatchFormat } from '../domain/batch-file.ts';
import { assertUndoable, newBatch, startApplying, type BatchAuthor, type BatchLine, type CatalogBatch } from '../domain/catalog-batch.ts';
import type { BatchFiles, BatchQueue, CatalogBatchStore } from '../ports/catalog-batches.ts';
import type { Clock, IdGenerator } from '../ports/write-store.ts';

export interface CatalogBatchDeps {
  readonly batches: CatalogBatchStore;
  readonly files: BatchFiles;
  readonly queue: BatchQueue;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

const FORMATS: Readonly<Record<string, BatchFormat>> = { 'text/csv': 'csv', 'application/x-ndjson': 'jsonl' };

export interface CreateUpload {
  readonly fileName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
}

export interface SubmitBatch {
  readonly uploadId?: string;
  readonly lines?: ReadonlyArray<BatchLine>;
  readonly reason: Reason;
}

export interface BatchRef {
  readonly batchId: string;
  readonly reason: Reason;
}

export const catalogBatchCommands = ({ batches, files, queue, clock, ids }: CatalogBatchDeps) => {
  const authorOf = ({ operator, channel }: Session, reason: Reason): BatchAuthor => ({
    operatorId: operator.operatorId,
    operatorName: operator.name,
    channel,
    reason: reason.text,
    at: clock.now().toISOString(),
  });
  const find = async (batchId: string): Promise<CatalogBatch> => {
    const batch = await batches.find(batchId);
    if (!batch) throw new NotFoundError('Lote não encontrado.', 'batch_not_found');
    return batch;
  };
  /** The batch exists, but nobody would go through its lines: better refused than stuck in "validating". */
  const startPreview = async (batch: CatalogBatch, { ctx }: CommandCall): Promise<void> => {
    try {
      await queue.send({ batchId: batch.batchId, phase: 'preview', from: 0, correlationId: ctx.correlationId, traceparent: ctx.traceparent });
    } catch (error) {
      await batches.save({ ...batch, state: 'failed', failure: { code: 'internal', field: null } });
      throw error;
    }
  };

  const createUpload: AdminCommand<CreateUpload, { uploadId: string; uploadUrl: string; expiresAt: string }> = {
    async execute({ fileName, contentType, sizeBytes }, _session, { idempotency }) {
      const uploadId = ids.next();
      const { url, expiresAt } = await files.uploadAddress(uploadId, { contentType, sizeBytes });
      const output = { aggregateId: uploadId, result: { uploadId, uploadUrl: url, expiresAt: expiresAt.toISOString() } };
      await batches.saveUpload({ uploadId, fileName, format: FORMATS[contentType] ?? 'csv' }, idempotency.recordFor(output));
      return output;
    },
  };

  const submit: AdminCommand<SubmitBatch, { batchId: string; state: 'validating' }> = {
    async execute({ uploadId, lines, reason }, session, call) {
      const upload = uploadId === undefined ? undefined : await batches.findUpload(uploadId);
      if (uploadId !== undefined && !upload) throw new NotFoundError('Envio não encontrado. Peça outro endereço de envio.', 'upload_not_found');
      const batchId = await batches.nextId();
      if (!upload) await files.putSource(batchId, (lines ?? []).map((line) => JSON.stringify(line)).join('\n'));
      else if (!(await files.keepUpload(upload.uploadId, batchId))) throw new ConflictError('O arquivo ainda não chegou. Envie-o para o endereço recebido e tente de novo.', 'upload_incomplete');
      const batch = newBatch({ batchId, kind: 'change', submitted: authorOf(session, reason), fileName: upload?.fileName ?? null, format: upload?.format ?? 'jsonl' });
      const output = { aggregateId: batchId, result: { batchId, state: 'validating' as const } };
      await batches.create(batch, call.idempotency.recordFor(output));
      await startPreview(batch, call);
      return output;
    },
  };

  const apply: AdminCommand<BatchRef, { batchId: string; state: 'applying' | 'applied' }> = {
    async execute({ batchId, reason }, session, { ctx, idempotency }) {
      const batch = await find(batchId);
      const answer = (state: 'applying' | 'applied') => ({ aggregateId: batchId, result: { batchId, state } });
      // C05: nothing is repeated. Asking again for a batch that stopped halfway makes it go on.
      if (batch.state === 'applied') return answer('applied');
      if (batch.state !== 'applying') await batches.save(startApplying(batch, authorOf(session, reason), clock.now()), { idempotency: idempotency.recordFor(answer('applying')) });
      await queue.send({ batchId, phase: 'apply', from: batch.state === 'applying' ? batch.done : 0, correlationId: ctx.correlationId, traceparent: ctx.traceparent });
      return answer('applying');
    },
  };

  const undo: AdminCommand<BatchRef, { undoBatchId: string; state: 'validating' }> = {
    async execute({ batchId, reason }, session, call) {
      const original = await find(batchId);
      assertUndoable(original, clock.now());
      const undoBatchId = await batches.nextId();
      const batch = newBatch({ batchId: undoBatchId, kind: 'undo', submitted: authorOf(session, reason), undoOf: batchId, total: original.total });
      const output = { aggregateId: undoBatchId, result: { undoBatchId, state: 'validating' as const } };
      await batches.create(batch, call.idempotency.recordFor(output));
      await startPreview(batch, call);
      return output;
    },
  };

  return { createUpload, submit, apply, undo };
};
