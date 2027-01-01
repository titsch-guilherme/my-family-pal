// Local executor of a service projector (ADR-0035 §1): long polling on the ElasticMQ queue, calling
// the SAME handler as the Lambda with an SQS-shaped batch, and deleting only the successful messages
// (partial batch response). Run with the query-side environment of the service:
//   node src/projector-runner.ts <service-name>
// With the consumer of a worker of the service (config/services.json), runs it with the command-side environment, also on
// its schedule:
//   node src/projector-runner.ts <service-name> <consumer>
import { DeleteMessageBatchCommand, GetQueueUrlCommand, ReceiveMessageCommand } from '@aws-sdk/client-sqs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { sqsClient } from './bootstrap.ts';
import { loadServices, queueName, servicePath } from './settings.ts';

export interface SqsBatchHandler {
  (event: { Records: Array<{ messageId: string; body: string }> }): Promise<{ batchItemFailures: ReadonlyArray<{ itemIdentifier: string }> }>;
}

/** Messages to delete: all received minus the ones the handler reported as failed. */
export const succeededMessages = (
  received: ReadonlyArray<{ readonly messageId: string; readonly receiptHandle: string }>,
  failures: ReadonlyArray<{ readonly itemIdentifier: string }>,
) => {
  const failed = new Set(failures.map((failure) => failure.itemIdentifier));
  return received.filter((message) => !failed.has(message.messageId));
};

export const runProjector = async (service: string, handler: SqsBatchHandler, env: NodeJS.ProcessEnv = process.env) => {
  const sqs = sqsClient(env);
  const url = (await sqs.send(new GetQueueUrlCommand({ QueueName: queueName(service) }))).QueueUrl;
  if (!url) throw new Error(`queue of ${service} not found (run pnpm local:up first)`);
  console.log(JSON.stringify({ level: 'INFO', message: 'projector polling', queue: queueName(service) }));
  for (;;) {
    const batch = await sqs.send(new ReceiveMessageCommand({ QueueUrl: url, MaxNumberOfMessages: 10, WaitTimeSeconds: 10 }));
    const received = (batch.Messages ?? []).flatMap((message) =>
      message.MessageId && message.ReceiptHandle && message.Body !== undefined
        ? [{ messageId: message.MessageId, receiptHandle: message.ReceiptHandle, body: message.Body }]
        : [],
    );
    if (received.length === 0) continue;
    const result = await handler({ Records: received.map(({ messageId, body }) => ({ messageId, body })) });
    const done = succeededMessages(received, result.batchItemFailures);
    if (done.length > 0) {
      await sqs.send(
        new DeleteMessageBatchCommand({
          QueueUrl: url,
          Entries: done.map((message, index) => ({ Id: String(index), ReceiptHandle: message.receiptHandle })),
        }),
      );
    }
  }
};

if (import.meta.main) {
  const service = process.argv[2];
  if (!service) throw new Error('usage: node src/projector-runner.ts <service-name>');
  const load = async (entry: string) => ((await import(pathToFileURL(entry).href)) as { handler: SqsBatchHandler }).handler;
  const consumer = process.argv[3];
  if (consumer) {
    const worker = loadServices().find(({ name }) => name === service)?.workers?.find((w) => w.consumer === consumer);
    if (!worker) throw new Error(`${service} has no worker ${consumer}`);
    const handler = await load(path.join(servicePath(service, 'command'), worker.entry));
    const onSchedule = handler as unknown as (event: object) => Promise<unknown>;
    if (worker.everySeconds) setInterval(() => void onSchedule({}).catch((error: unknown) => console.error(error)), worker.everySeconds * 1000);
    await runProjector(worker.consumer, handler);
  } else {
    await runProjector(service, await load(path.join(servicePath(service, 'query'), 'src/main/projector-lambda.ts')));
  }
}
