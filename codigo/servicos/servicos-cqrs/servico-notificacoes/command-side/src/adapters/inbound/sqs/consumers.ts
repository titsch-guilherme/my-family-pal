import { createEventConsumer, createWorker, type Worker } from '@mfp/service-kit';
import type { Deliver } from '../../../application/delivery.ts';
import type { Intake } from '../../../application/intake.ts';
import type { PushAnswer } from '../../../ports/delivery.ts';
import { SERVICE_NAME } from '../../../service-info.ts';
import { deliveryOf } from '../../outbound/sqs/delivery-message.ts';
import { parseEvent } from './parse-event.ts';

export interface WorkerSettings {
  readonly env: string;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

export const workerOf = (name: 'intake' | 'delivery', { env, version, logLevel, pseudonymSecret }: WorkerSettings): Worker =>
  createWorker({ service: `${SERVICE_NAME}-${name}`, metricsService: SERVICE_NAME, side: 'command', env, version, ...(logLevel ? { logLevel } : {}), ...(pseudonymSecret ? { pseudonymSecret } : {}) });

/** Events of the family and requests of reminders. */
export const createIntakeConsumer = (intake: Intake, worker: Worker) =>
  createEventConsumer({ worker, projection: 'intake', parse: parseEvent, noFamily: 'none' }, (event) => intake(event));

/** Reminders whose time came. */
export const createDeliveryConsumer = (deliver: Deliver, worker: Worker) => createEventConsumer({ worker, projection: 'delivery', parse: parseEvent }, (event) => deliver(deliveryOf(event)));

/** Accepted by FCM or not, and how long after the time of the reminder (RNF-DISP-010); the log says why not. */
export const measureOf =
  ({ log, metrics }: Worker) =>
  ({ outcome, status, code }: PushAnswer, seconds: number): void => {
    metrics.record('ReminderPushSeconds', seconds, 'Seconds', { outcome });
    if (outcome !== 'accepted') log.warn({ outcome, status, code }, 'reminder push not accepted');
  };
