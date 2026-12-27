import { createEventConsumer, createWorker } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { parseCloudEvent } from '../adapters/inbound/sqs/projector-handler.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoTimeline } from '../adapters/outbound/dynamodb/dynamo-timeline.ts';
import { NO_FAMILY } from '../application/projector.ts';
import { createTimelineProjector } from '../application/timeline.ts';
import { SERVICE_NAME } from '../service-info.ts';

// Lambda entry point of the timeline (SQS -> table `-timeline`). It only writes there: the events say all it needs.
const { SERVICE_ENV, SERVICE_VERSION, LOG_LEVEL, PSEUDONYM_SECRET, TIMELINE_TABLE } = await resolveSecretVariables(process.env);
if (!SERVICE_ENV || !TIMELINE_TABLE) throw new Error('SERVICE_ENV and TIMELINE_TABLE are required by the timeline.');
const project = createTimelineProjector(new DynamoTimeline(createDocumentClient(), TIMELINE_TABLE));
const worker = createWorker({
  service: `${SERVICE_NAME}-timeline`,
  metricsService: SERVICE_NAME,
  side: 'query',
  env: SERVICE_ENV,
  version: SERVICE_VERSION ?? 'dev',
  ...(LOG_LEVEL ? { logLevel: LOG_LEVEL } : {}),
  ...(PSEUDONYM_SECRET ? { pseudonymSecret: PSEUDONYM_SECRET } : {}),
});

export const handler = createEventConsumer({ worker, projection: 'timeline', parse: parseCloudEvent, noFamily: NO_FAMILY }, (event) => project(event));
