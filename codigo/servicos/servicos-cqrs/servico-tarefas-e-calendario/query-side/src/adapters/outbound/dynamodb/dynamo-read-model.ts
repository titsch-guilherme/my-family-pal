import { DeleteCommand, PutCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { copySks, familyPk, mainSk, type AnyDoc, type FamilyDirectory } from '@mfp/servico-tarefas-e-calendario-shared';
import { DynamoTaskReader, itemOf, readDirectory, type DocumentClientLike } from '@mfp/servico-tarefas-e-calendario-shared/dynamodb';
import { DirectoryConflictError, type ReadModelRepository, type StoredDirectory } from '../../../ports/read-model.ts';

const MAX_ATTEMPTS = 3;
const named = (error: unknown, name: string): boolean => error instanceof Error && error.name === name;

/**
 * Table `mfp-<env>-servico-tarefas-e-calendario-read`: copies of the documents, with the same items as the write table
 * (`layout.ts`), and the family projection (`SK=DIRECTORY`, optimistic `directoryVersion`).
 */
export class DynamoReadModel extends DynamoTaskReader implements ReadModelRepository {
  constructor(client: DocumentClientLike, table: string) {
    super(client, table, { consistent: false });
  }

  async putIfNewer(doc: AnyDoc): Promise<void> {
    const TableName = this.table;
    const PK = familyPk(doc.familyId);
    for (let attempt = 1; ; attempt += 1) {
      const before = await this.get(doc.familyId, doc.kind, doc.id);
      if (before && before.version >= doc.version) return;
      const sks = copySks(doc);
      const stale = before ? copySks(before).filter((sk) => !sks.includes(sk)) : [];
      try {
        await this.client.send(
          new TransactWriteCommand({
            TransactItems: [
              {
                Put: {
                  TableName,
                  Item: itemOf(doc, mainSk(doc.kind, doc.id)),
                  ...(before
                    ? { ConditionExpression: 'version = :v', ExpressionAttributeValues: { ':v': before.version } }
                    : { ConditionExpression: 'attribute_not_exists(PK)' }),
                },
              },
              ...sks.map((sk) => ({ Put: { TableName, Item: itemOf(doc, sk) } })),
              ...stale.map((SK) => ({ Delete: { TableName, Key: { PK, SK } } })),
            ],
          }),
        );
        return;
      } catch (error) {
        // Another run of the projector wrote it first, or the read was behind: look again. The queue retries after that.
        if (!named(error, 'TransactionCanceledException') || attempt >= MAX_ATTEMPTS) throw error;
      }
    }
  }

  getDirectory(familyId: string): Promise<StoredDirectory | undefined> {
    return readDirectory(this.client, this.table, familyId);
  }

  async putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined): Promise<void> {
    try {
      await this.client.send(
        new PutCommand({
          TableName: this.table,
          Item: { PK: familyPk(directory.familyId), SK: 'DIRECTORY', entity: 'Directory', ...directory, directoryVersion: (expectedVersion ?? 0) + 1 },
          ...(expectedVersion === undefined
            ? { ConditionExpression: 'attribute_not_exists(PK)' }
            : { ConditionExpression: 'directoryVersion = :v', ExpressionAttributeValues: { ':v': expectedVersion } }),
        }),
      );
    } catch (error) {
      if (named(error, 'ConditionalCheckFailedException')) throw new DirectoryConflictError();
      throw error;
    }
  }

  async deleteDirectory(familyId: string): Promise<void> {
    await this.client.send(new DeleteCommand({ TableName: this.table, Key: { PK: familyPk(familyId), SK: 'DIRECTORY' } }));
  }
}
