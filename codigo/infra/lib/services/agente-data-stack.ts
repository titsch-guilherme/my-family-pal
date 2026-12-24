// `mfp-<env>-svc-agente-data`: the table of the assistant (conversations, usage counters, pending actions), PK/SK, on demand.
import { RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'agente';
export const BY_UPDATED_AT = 'byUpdatedAt';
export const BY_MONTH = 'byMonth';

export class AgenteDataStack extends Stack {
  readonly table: dynamodb.TableV2;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, props: StackProps) {
    super(scope, id, props);
    this.table = new dynamodb.TableV2(this, 'Table', {
      tableName: `mfp-${config.name}-${SERVICE}`,
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      // Conversations of a person by the last message, with strong reads. A local index only exists if born with the table.
      localSecondaryIndexes: [{ indexName: BY_UPDATED_AT, sortKey: { name: 'updatedAt', type: dynamodb.AttributeType.STRING } }],
      // Use of the families in a month, for the team (RF-BKO-USOIA-005). Only that has `usageMonth`: no conversation is here.
      globalSecondaryIndexes: [
        { indexName: BY_MONTH, partitionKey: { name: 'usageMonth', type: dynamodb.AttributeType.STRING }, sortKey: { name: 'PK', type: dynamodb.AttributeType.STRING } },
      ],
      timeToLiveAttribute: 'ttl',
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      deletionProtection: config.data.deletionProtection,
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    });
  }
}
