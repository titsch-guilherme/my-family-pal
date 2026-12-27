import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { DocumentClientLike } from './document-client.ts';

/** Takes the name of a deleted family out of an item: the id takes its place, as where a name was never told. */
export const forgetFamilyName = async (client: DocumentClientLike, TableName: string, Key: { readonly PK: string; readonly SK: string }, familyId: string): Promise<void> => {
  try {
    await client.send(
      new UpdateCommand({
        TableName,
        Key,
        UpdateExpression: 'SET familyName = :id',
        // Without it, an item removed meanwhile would come back with the name alone.
        ConditionExpression: 'attribute_exists(PK)',
        ExpressionAttributeValues: { ':id': familyId },
      }),
    );
  } catch (error) {
    if ((error as Error).name !== 'ConditionalCheckFailedException') throw error;
  }
};
