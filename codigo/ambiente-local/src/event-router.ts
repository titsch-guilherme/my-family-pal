// Local stand-in for DynamoDB Streams -> EventBridge Pipes -> bus rules -> SQS (ADR-0019, ADR-0035 §1):
// reads the stream of each write table, keeps the outbox items (`entity = Event`, INSERT), wraps the
// CloudEvent in the EventBridge envelope and delivers it to the queues of the matching subscriptions.
import { DescribeTableCommand } from '@aws-sdk/client-dynamodb';
import {
  DescribeStreamCommand,
  DynamoDBStreamsClient,
  GetRecordsCommand,
  GetShardIteratorCommand,
  type _Record as StreamRecord,
} from '@aws-sdk/client-dynamodb-streams';
import { GetQueueUrlCommand, SendMessageCommand } from '@aws-sdk/client-sqs';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { dynamoClient, sqsClient } from './bootstrap.ts';
import { awsEndpoints, FAKE_AWS_ENV, loadServices, queueName, tableName, type ServiceDefinition } from './settings.ts';

export interface CloudEventLike {
  readonly id: string;
  readonly type: string;
  readonly source: string;
  readonly time?: string;
  readonly [field: string]: unknown;
}

/** Outbox item of a stream record, or undefined when the record is not a new outbox event. */
export const outboxEvent = (record: StreamRecord): CloudEventLike | undefined => {
  if (record.eventName !== 'INSERT' || !record.dynamodb?.NewImage) return undefined;
  const item = unmarshall(record.dynamodb.NewImage as Parameters<typeof unmarshall>[0]) as { entity?: unknown; detail?: unknown };
  if (item.entity !== 'Event' || typeof item.detail !== 'object' || item.detail === null) return undefined;
  return item.detail as CloudEventLike;
};

/** EventBridge envelope as SQS delivers it; the projector reads the CloudEvent from `detail`. */
export const toEventBridgeEnvelope = (event: CloudEventLike) => ({
  version: '0',
  id: event.id,
  'detail-type': event.type,
  source: event.source,
  account: '000000000000',
  time: event.time ?? new Date().toISOString(),
  region: FAKE_AWS_ENV.AWS_REGION,
  resources: [],
  detail: event,
});

export const consumersFor = (eventType: string, services: readonly ServiceDefinition[]): string[] => [
  ...new Set(
    services.flatMap((service) =>
      service.subscriptions.filter((s) => eventType.startsWith(s.eventTypePrefix)).map((s) => s.consumer),
    ),
  ),
];

const POLL_MS = 500;

export const runEventRouter = async (services: readonly ServiceDefinition[], env: NodeJS.ProcessEnv = process.env) => {
  const dynamo = dynamoClient(env);
  const sqs = sqsClient(env);
  const streams = new DynamoDBStreamsClient({
    region: FAKE_AWS_ENV.AWS_REGION,
    endpoint: awsEndpoints(env).dynamodb,
    credentials: { accessKeyId: FAKE_AWS_ENV.AWS_ACCESS_KEY_ID, secretAccessKey: FAKE_AWS_ENV.AWS_SECRET_ACCESS_KEY },
  });
  const queueUrls = new Map<string, string>();
  const queueUrl = async (consumer: string) => {
    let url = queueUrls.get(consumer);
    if (!url) {
      url = (await sqs.send(new GetQueueUrlCommand({ QueueName: queueName(consumer) }))).QueueUrl;
      if (!url) throw new Error(`queue of ${consumer} not found`);
      queueUrls.set(consumer, url);
    }
    return url;
  };

  /**
   * streamArn/shardId -> iterator. Shards are read from TRIM_HORIZON: after a restart the last 24 h are
   * delivered again, which is safe because projectors are idempotent (at-least-once, as in AWS).
   */
  const iterators = new Map<string, string | undefined>();

  for (;;) {
    for (const service of services) {
      const table = tableName(service.name, 'write');
      const streamArn = (await dynamo.send(new DescribeTableCommand({ TableName: table }))).Table?.LatestStreamArn;
      if (!streamArn) continue;
      const shards = (await streams.send(new DescribeStreamCommand({ StreamArn: streamArn }))).StreamDescription?.Shards ?? [];
      for (const shard of shards) {
        const shardId = shard.ShardId;
        if (!shardId) continue;
        const key = `${streamArn}/${shardId}`;
        if (!iterators.has(key)) {
          const iterator = await streams.send(
            new GetShardIteratorCommand({ StreamArn: streamArn, ShardId: shardId, ShardIteratorType: 'TRIM_HORIZON' }),
          );
          iterators.set(key, iterator.ShardIterator);
        }
        const iterator = iterators.get(key);
        if (!iterator) continue;
        const page = await streams.send(new GetRecordsCommand({ ShardIterator: iterator }));
        iterators.set(key, page.NextShardIterator);
        for (const record of page.Records ?? []) {
          const event = outboxEvent(record);
          if (!event) continue;
          const consumers = consumersFor(event.type, services);
          for (const consumer of consumers) {
            await sqs.send(
              new SendMessageCommand({ QueueUrl: await queueUrl(consumer), MessageBody: JSON.stringify(toEventBridgeEnvelope(event)) }),
            );
          }
          console.log(JSON.stringify({ level: 'INFO', message: 'event routed', type: event.type, id: event.id, consumers }));
        }
      }
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
};

if (import.meta.main) await runEventRouter(loadServices());
