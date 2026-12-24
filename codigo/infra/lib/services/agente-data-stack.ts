// `mfp-<env>-svc-agente-data`: the tables of the assistant, PK/SK, on demand. One has the conversations, usage counters and
// pending actions; the other, only what people send to the team, so that reading it opens no other conversation (ADR-0053 §5).
import { RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'agente';
export const BY_UPDATED_AT = 'byUpdatedAt';

export class AgenteDataStack extends Stack {
  readonly table: dynamodb.TableV2;
  readonly sharedTable: dynamodb.TableV2;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, props: StackProps) {
    super(scope, id, props);
    const settings = {
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      timeToLiveAttribute: 'ttl',
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      deletionProtection: config.data.deletionProtection,
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    } satisfies dynamodb.TablePropsV2;
    this.table = new dynamodb.TableV2(this, 'Table', {
      ...settings,
      tableName: `mfp-${config.name}-${SERVICE}`,
      // Conversations of a person by the last message, with strong reads. A local index only exists if born with the table.
      localSecondaryIndexes: [{ indexName: BY_UPDATED_AT, sortKey: { name: 'updatedAt', type: dynamodb.AttributeType.STRING } }],
    });
    this.sharedTable = new dynamodb.TableV2(this, 'SharedTable', { ...settings, tableName: `mfp-${config.name}-${SERVICE}-shared` });
  }
}
