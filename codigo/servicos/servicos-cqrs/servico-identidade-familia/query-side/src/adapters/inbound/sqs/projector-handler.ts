import type { CloudEvent } from '@mfp/contracts';
import { createEventConsumer, createWorker, type Worker } from '@mfp/service-kit';
import { NO_FAMILY, type Projector } from '../../../application/projector.ts';

export type { SqsBatchResponseLike, SqsEventLike } from '@mfp/service-kit';

/**
 * O EventBridge entrega, via SQS, o evento completo; o CloudEvent do projeto fica em `detail`
 * (03-cqrs-e-eventos §1). Aceita também o CloudEvent "cru" (testes, reprocessamento da DLQ).
 */
export const parseCloudEvent = (body: string): CloudEvent => {
  const parsed = JSON.parse(body) as { detail?: unknown } & Partial<CloudEvent>;
  const event = (parsed.detail ?? parsed) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string' || !event.familyid) {
    throw new Error('Mensagem não é um CloudEvent 1.0 válido.');
  }
  return event as CloudEvent;
};

/** Worker that writes nothing (tests and local runs that do not look at the logs). */
const silentWorker = (): Worker => createWorker({ service: 'projector', side: 'query', env: 'test', stream: { write() {} } });

/**
 * SQS inbound adapter (projector), on the service kit's event consumer: continues the producer's trace (linked span),
 * logs one line per event with its outcome and publishes `ProjectionLagSeconds`/`ProjectionFailed`
 * (padroes-obrigatorios §2 and §6). Partial failures: only the failed messages go back to the queue
 * (`ReportBatchItemFailures`) and, after the retries, to the DLQ. Duplicate delivery is safe because the use case is
 * idempotent.
 */
export const createProjectorHandler = (project: Projector, worker: Worker = silentWorker()) =>
  createEventConsumer(
    {
      worker,
      projection: 'family-views',
      parse: parseCloudEvent,
      noFamily: NO_FAMILY,
    },
    (event) => project(event),
  );
