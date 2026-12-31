import { SendMessageBatchCommand, type SQSClient } from '@aws-sdk/client-sqs';

const BATCH = 10;

/** Puts every message in a queue of this service; it fails when one is refused, for the caller to send all of them again. */
export const sendAll = async (client: Pick<SQSClient, 'send'>, url: string, messages: ReadonlyArray<object>): Promise<void> => {
  for (let i = 0; i < messages.length; i += BATCH) {
    const Entries = messages.slice(i, i + BATCH).map((message, n) => ({ Id: String(n), MessageBody: JSON.stringify(message) }));
    const out = await client.send(new SendMessageBatchCommand({ QueueUrl: url, Entries }));
    if ((out.Failed ?? []).length > 0) throw new Error('SQS refused part of the messages.');
  }
};
