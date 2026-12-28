import { DynamoAuditWriter } from '@mfp/admin-kit/aws';
import { createEventConsumer, createWorker } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { parseCloudEvent } from '../adapters/inbound/sqs/projector-handler.ts';
import { appendOnce } from '../adapters/outbound/trail/append-once.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoTimeline } from '../adapters/outbound/dynamodb/dynamo-timeline.ts';
import { NO_FAMILY } from '../application/projector.ts';
import { createSystemTrail } from '../application/system-trail.ts';
import { createTimelineProjector } from '../application/timeline.ts';
import { SERVICE_NAME } from '../service-info.ts';

// Lambda entry point of the timeline (SQS -> table `-timeline`). It also writes to the trail what the system did to an
// access. It reads nothing else: the events say all it needs.
const { SERVICE_ENV, SERVICE_VERSION, LOG_LEVEL, PSEUDONYM_SECRET, TIMELINE_TABLE, BACKOFFICE_AUDIT_TABLE } = await resolveSecretVariables(process.env);
if (!SERVICE_ENV || !TIMELINE_TABLE || !BACKOFFICE_AUDIT_TABLE) throw new Error('SERVICE_ENV, TIMELINE_TABLE and BACKOFFICE_AUDIT_TABLE are required by the timeline.');
const documents = createDocumentClient();
const project = createTimelineProjector(new DynamoTimeline(documents, TIMELINE_TABLE));
const recordSystem = createSystemTrail(appendOnce(new DynamoAuditWriter(documents, BACKOFFICE_AUDIT_TABLE)));
const worker = createWorker({
  service: `${SERVICE_NAME}-timeline`,
  metricsService: SERVICE_NAME,
  side: 'query',
  env: SERVICE_ENV,
  version: SERVICE_VERSION ?? 'dev',
  ...(LOG_LEVEL ? { logLevel: LOG_LEVEL } : {}),
  ...(PSEUDONYM_SECRET ? { pseudonymSecret: PSEUDONYM_SECRET } : {}),
});

export const handler = createEventConsumer({ worker, projection: 'timeline', parse: parseCloudEvent, noFamily: NO_FAMILY }, async (event) => {
  const recorded = await recordSystem(event);
  return recorded === 'applied' ? recorded : project(event);
});
