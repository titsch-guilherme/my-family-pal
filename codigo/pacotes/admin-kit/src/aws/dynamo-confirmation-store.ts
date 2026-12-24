import { DeleteCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import type { Confirmation, ConfirmationStore } from '../ports.ts';
import type { AwsClientLike } from './clients.ts';

const seconds = (date: Date): number => Math.floor(date.getTime() / 1000);

/** Table `mfp-<env>-backoffice-control`. The condition checks the time too, because DynamoDB deletes expired items late. */
export class DynamoConfirmationStore implements ConfirmationStore {
  readonly #client: AwsClientLike;
  readonly #table: string;

  constructor(client: AwsClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async save({ id, operatorId, fingerprint, expiresAt }: Confirmation): Promise<void> {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK: `CONFIRMATION#${id}`, operatorId, fingerprint, expiresAt: seconds(expiresAt) } }));
  }

  async consume(id: string, operatorId: string, fingerprint: string, now: Date): Promise<boolean> {
    try {
      await this.#client.send(
        new DeleteCommand({
          TableName: this.#table,
          Key: { PK: `CONFIRMATION#${id}` },
          ConditionExpression: 'operatorId = :operator AND fingerprint = :fingerprint AND expiresAt > :now',
          ExpressionAttributeValues: { ':operator': operatorId, ':fingerprint': fingerprint, ':now': seconds(now) },
        }),
      );
      return true;
    } catch (error) {
      if (error instanceof Error && error.name === 'ConditionalCheckFailedException') return false;
      throw error;
    }
  }
}
