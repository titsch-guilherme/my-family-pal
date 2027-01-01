// A Lambda of a service that reacts to events of the bus and needs nothing else of the container: rule -> SQS -> this.
import type { CloudEvent } from '@mfp/contracts';
import { resolveSecretVariables } from './secrets.ts';
import { createEventConsumer, createWorker, type LambdaContextLike, type SqsBatchResponseLike, type SqsEventLike } from './worker.ts';

export type Variables = Readonly<Record<string, string | undefined>>;

/** EventBridge puts the CloudEvent in `detail`; a message sent again from the DLQ may be the event itself. */
export const parseCloudEvent = (body: string): CloudEvent => {
  const message = JSON.parse(body) as { detail?: unknown };
  const event = (message.detail ?? message) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string') throw new Error('Message is not a valid CloudEvent 1.0.');
  return event as CloudEvent;
};

/** `name`: `data-export`, `data-erasure`, in the logs and in the metrics. `reaction` gets the variables with the secrets read. */
export const eventLambda = async (
  name: string,
  serviceName: string,
  reaction: (variables: Variables) => (event: CloudEvent) => Promise<string>,
): Promise<(event: SqsEventLike, context?: LambdaContextLike) => Promise<SqsBatchResponseLike>> => {
  const variables = await resolveSecretVariables(process.env);
  const { SERVICE_ENV = 'local', SERVICE_VERSION = 'dev', LOG_LEVEL, PSEUDONYM_SECRET } = variables;
  const react = reaction(variables);
  const worker = createWorker({
    service: `${serviceName}-${name}`,
    metricsService: serviceName,
    side: 'command',
    env: SERVICE_ENV,
    version: SERVICE_VERSION,
    ...(LOG_LEVEL ? { logLevel: LOG_LEVEL } : {}),
    ...(PSEUDONYM_SECRET ? { pseudonymSecret: PSEUDONYM_SECRET } : {}),
  });
  return createEventConsumer({ worker, projection: name, parse: parseCloudEvent, noFamily: 'none' }, (event) => react(event));
};
