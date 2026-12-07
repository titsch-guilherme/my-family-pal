import type { CloudEvent } from '@mfp/contracts';
import type { ItemCreatedProjector } from '../../../application/project-item-created.ts';

/** Subconjunto do `SQSEvent` do Lambda (evita depender de @types/aws-lambda no código de produção). */
export interface SqsEventLike {
  readonly Records: ReadonlyArray<{ readonly messageId: string; readonly body: string }>;
}

export interface SqsBatchResponseLike {
  readonly batchItemFailures: ReadonlyArray<{ readonly itemIdentifier: string }>;
}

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

/**
 * Adaptador de entrada SQS (projetor). Falhas parciais: só as mensagens com erro voltam para a fila
 * (`ReportBatchItemFailures`) e, após as retentativas, vão para a DLQ. Entrega duplicada é segura
 * porque o caso de uso é idempotente.
 */
export const createProjectorHandler =
  (project: ItemCreatedProjector, onError: (messageId: string, error: unknown) => void = () => undefined) =>
  async (event: SqsEventLike): Promise<SqsBatchResponseLike> => {
    const failures: Array<{ itemIdentifier: string }> = [];
    for (const record of event.Records) {
      try {
        await project(parseCloudEvent(record.body));
      } catch (error) {
        onError(record.messageId, error);
        failures.push({ itemIdentifier: record.messageId });
      }
    }
    return { batchItemFailures: failures };
  };
