// Creates the tables (DynamoDB Local) and queues (ElasticMQ) of the registered services. Idempotent.
import { CreateTableCommand, DescribeTableCommand, DynamoDBClient, ResourceNotFoundException } from '@aws-sdk/client-dynamodb';
import { CreateQueueCommand, GetQueueAttributesCommand, SQSClient } from '@aws-sdk/client-sqs';
import {
  awsEndpoints,
  deadLetterQueueName,
  FAKE_AWS_ENV,
  queueName,
  tableName,
  type ServiceDefinition,
} from './settings.ts';

const credentials = { accessKeyId: FAKE_AWS_ENV.AWS_ACCESS_KEY_ID, secretAccessKey: FAKE_AWS_ENV.AWS_SECRET_ACCESS_KEY };

export const dynamoClient = (env: NodeJS.ProcessEnv = process.env) =>
  new DynamoDBClient({ region: FAKE_AWS_ENV.AWS_REGION, endpoint: awsEndpoints(env).dynamodb, credentials });

export const sqsClient = (env: NodeJS.ProcessEnv = process.env) =>
  new SQSClient({ region: FAKE_AWS_ENV.AWS_REGION, endpoint: awsEndpoints(env).sqs, credentials });

const ensureTable = async (client: DynamoDBClient, name: string, withStream: boolean): Promise<boolean> => {
  try {
    await client.send(new DescribeTableCommand({ TableName: name }));
    return false;
  } catch (error) {
    if (!(error instanceof ResourceNotFoundException)) throw error;
  }
  await client.send(
    new CreateTableCommand({
      TableName: name,
      BillingMode: 'PAY_PER_REQUEST',
      AttributeDefinitions: [
        { AttributeName: 'PK', AttributeType: 'S' },
        { AttributeName: 'SK', AttributeType: 'S' },
      ],
      KeySchema: [
        { AttributeName: 'PK', KeyType: 'HASH' },
        { AttributeName: 'SK', KeyType: 'RANGE' },
      ],
      ...(withStream ? { StreamSpecification: { StreamEnabled: true, StreamViewType: 'NEW_IMAGE' } } : {}),
    }),
  );
  return true;
};

const ensureQueue = async (client: SQSClient, consumer: string): Promise<string> => {
  const dlq = await client.send(new CreateQueueCommand({ QueueName: deadLetterQueueName(consumer) }));
  const dlqArn = (
    await client.send(new GetQueueAttributesCommand({ QueueUrl: dlq.QueueUrl, AttributeNames: ['QueueArn'] }))
  ).Attributes?.QueueArn;
  const queue = await client.send(
    new CreateQueueCommand({
      QueueName: queueName(consumer),
      Attributes: {
        VisibilityTimeout: '30',
        ...(dlqArn ? { RedrivePolicy: JSON.stringify({ deadLetterTargetArn: dlqArn, maxReceiveCount: '5' }) } : {}),
      },
    }),
  );
  if (!queue.QueueUrl) throw new Error(`queue ${queueName(consumer)} was not created`);
  return queue.QueueUrl;
};

export const bootstrap = async (services: readonly ServiceDefinition[], env: NodeJS.ProcessEnv = process.env) => {
  const dynamo = dynamoClient(env);
  const sqs = sqsClient(env);
  const created: string[] = [];
  for (const service of services) {
    if (await ensureTable(dynamo, tableName(service.name, 'write'), true)) created.push(tableName(service.name, 'write'));
    if (!service.singleTable && await ensureTable(dynamo, tableName(service.name, 'read'), false)) created.push(tableName(service.name, 'read'));
  }
  const consumers = new Set(services.flatMap((service) => [...service.subscriptions, ...(service.workers ?? [])].map(({ consumer }) => consumer)));
  for (const consumer of consumers) await ensureQueue(sqs, consumer);
  dynamo.destroy();
  sqs.destroy();
  return created;
};
