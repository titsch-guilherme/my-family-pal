import type { CloudEvent } from '@mfp/contracts';
import { createEventConsumer, createWorker, type SqsEventLike } from '@mfp/service-kit';
import { SERVICE_NAME } from '../../../service-info.ts';
import { parseEvent } from './parse-event.ts';

export interface EntrySettings {
  readonly env: string;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

export interface WorkerEntry {
  /** `calendar-sync`, `reminders`: name in the logs and in the metrics. */
  readonly name: string;
  readonly projection: string;
  readonly handle: (event: CloudEvent) => Promise<string>;
  /** Queues what is due, and says how much. */
  readonly sweep: () => Promise<number>;
}

/** Function with a queue and a schedule: from the queue, one message at a time; from the schedule, queues what is due. */
export const createWorkerEntry = ({ name, projection, handle, sweep }: WorkerEntry, { env, version, logLevel, pseudonymSecret }: EntrySettings) => {
  const worker = createWorker({ service: `${SERVICE_NAME}-${name}`, metricsService: SERVICE_NAME, side: 'command', env, version, ...(logLevel ? { logLevel } : {}), ...(pseudonymSecret ? { pseudonymSecret } : {}) });
  const consume = createEventConsumer({ worker, projection, parse: parseEvent }, (event) => handle(event) as never);
  return async (event: SqsEventLike | { readonly Records?: undefined }) => {
    if (event.Records) return consume(event);
    const due = await sweep();
    worker.log.info({ operation: `${name}-sweep`, outcome: 'ok', due }, 'queued what is due');
    return { due };
  };
};
