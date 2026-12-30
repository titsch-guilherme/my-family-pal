import { DeleteCommand, PutCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { deleteFamilyDirectory, putFamilyDirectory } from '@mfp/service-kit/family-directory';
import { copySks, familyPk, mainSk, type AnyDoc, type FamilyDirectory } from '@mfp/servico-tarefas-e-calendario-shared';
import { DynamoTaskReader, itemOf, readDirectory, type DocumentClientLike } from '@mfp/servico-tarefas-e-calendario-shared/dynamodb';
import { DirectoryConflictError, FamilyDeletedError, type ReadModelRepository, type StoredDirectory } from '../../../ports/read-model.ts';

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
    const outcome = await putFamilyDirectory(this.client, this.table, familyPk(directory.familyId), { ...directory }, expectedVersion);
    if (outcome === 'conflict') throw new DirectoryConflictError();
    if (outcome === 'deleted') throw new FamilyDeletedError();
  }

  async deleteDirectory(familyId: string): Promise<void> {
    await deleteFamilyDirectory(this.client, this.table, familyPk(familyId));
  }
}
