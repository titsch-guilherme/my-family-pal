import { DeleteCommand, GetCommand, PutCommand, UpdateCommand, type GetCommandOutput } from '@aws-sdk/lib-dynamodb';
import type { Approval, Confirmation, ConfirmationStore } from '../ports.ts';
import type { AwsClientLike } from './clients.ts';

const seconds = (date: Date): number => Math.floor(date.getTime() / 1000);
const keyOf = (id: string) => ({ PK: `CONFIRMATION#${id}` });

interface Item {
  readonly operatorId: string;
  readonly fingerprint: string;
  readonly expiresAt: number;
  readonly approval?: Omit<Approval, 'requestedAt'> & { readonly requestedAt: string };
}

/** Table `mfp-<env>-backoffice-control`. The conditions check the time too, because DynamoDB deletes expired items late. */
export class DynamoConfirmationStore implements ConfirmationStore {
  readonly #client: AwsClientLike;
  readonly #table: string;

  constructor(client: AwsClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async save({ id, operatorId, fingerprint, expiresAt, approval }: Confirmation): Promise<void> {
    const item: Item = {
      operatorId,
      fingerprint,
      expiresAt: seconds(expiresAt),
      ...(approval ? { approval: { ...approval, requestedAt: approval.requestedAt.toISOString() } } : {}),
    };
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { ...keyOf(id), ...item } }));
  }

  async find(id: string, operatorId: string, now: Date): Promise<Confirmation | undefined> {
    const { Item: item } = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: keyOf(id), ConsistentRead: true }))) as GetCommandOutput;
    const saved = item as Item | undefined;
    if (saved?.operatorId !== operatorId || saved.expiresAt <= seconds(now)) return undefined;
    const { fingerprint, expiresAt, approval } = saved;
    return {
      id,
      operatorId,
      fingerprint,
      expiresAt: new Date(expiresAt * 1000),
      ...(approval ? { approval: { ...approval, requestedAt: new Date(approval.requestedAt) } } : {}),
    };
  }

  approve(id: string, operatorId: string, now: Date): Promise<boolean> {
    return this.#holds(
      new UpdateCommand({
        TableName: this.#table,
        Key: keyOf(id),
        UpdateExpression: 'SET approval.approved = :yes',
        ConditionExpression: 'operatorId = :operator AND expiresAt > :now AND attribute_exists(approval)',
        ExpressionAttributeValues: { ':operator': operatorId, ':now': seconds(now), ':yes': true },
      }),
    );
  }

  consume(id: string, operatorId: string, fingerprint: string, now: Date, { approved = false } = {}): Promise<boolean> {
    return this.#holds(
      new DeleteCommand({
        TableName: this.#table,
        Key: keyOf(id),
        ConditionExpression: `operatorId = :operator AND fingerprint = :fingerprint AND expiresAt > :now${approved ? ' AND approval.approved = :yes' : ''}`,
        ExpressionAttributeValues: { ':operator': operatorId, ':fingerprint': fingerprint, ':now': seconds(now), ...(approved ? { ':yes': true } : {}) },
      }),
    );
  }

  /** Sends a conditional write; `false` when the condition does not hold. */
  async #holds(command: unknown): Promise<boolean> {
    try {
      await this.#client.send(command);
      return true;
    } catch (error) {
      if (error instanceof Error && error.name === 'ConditionalCheckFailedException') return false;
      throw error;
    }
  }
}
