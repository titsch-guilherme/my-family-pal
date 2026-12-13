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
 * Adaptador de entrada SQS (projetor), sobre o consumidor de eventos do service-kit: continua o trace do produtor
 * (span ligado), registra uma linha por evento com o resultado e publica `ProjectionLagSeconds`/`ProjectionFailed`
 * (padroes-obrigatorios §2 e §6). Falhas parciais: só as mensagens com erro voltam para a fila
 * (`ReportBatchItemFailures`) e, após as retentativas, vão para a DLQ. Entrega duplicada é segura porque o caso de
 * uso é idempotente.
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
