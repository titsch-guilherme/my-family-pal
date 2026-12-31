import { PutCommand } from '@aws-sdk/lib-dynamodb';
import type { Key } from '@mfp/servico-notificacoes-shared';
import type { DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';

export interface Access {
  readonly blocked: boolean;
}

/** Blocked or not, unless a newer event said it before: an older one arriving late changes nothing. */
export const putAccess = async (client: DocumentClientLike, table: string, key: Key, blocked: boolean, order: string): Promise<void> => {
  try {
    await client.send(
      new PutCommand({
        TableName: table,
        Item: { ...key, entity: 'Access', blocked, changeOrder: order },
        ConditionExpression: 'attribute_not_exists(PK) OR changeOrder < :x',
        ExpressionAttributeValues: { ':x': order },
      }),
    );
  } catch (error) {
    if (!(error instanceof Error) || error.name !== 'ConditionalCheckFailedException') throw error;
  }
};
