// `mfp-<env>-svc-identidade-familia-data`: the service's tables (ADR-0020), the same keys the local environment
// creates (codigo/ambiente-local/src/bootstrap.ts): PK/SK, on demand; the write table has Streams for the outbox.
import { RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'identidade-familia';

export class IdentidadeFamiliaDataStack extends Stack {
  readonly writeTable: dynamodb.TableV2;
  readonly readTable: dynamodb.TableV2;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, props: StackProps) {
    super(scope, id, props);
    const common = {
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      deletionProtection: config.data.deletionProtection,
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    };
    this.writeTable = new dynamodb.TableV2(this, 'WriteTable', {
      ...common,
      tableName: `mfp-${config.name}-${SERVICE}-write`,
      // Outbox (90 days) and idempotency records (24 h) expire through `expiresAt`.
      timeToLiveAttribute: 'expiresAt',
      dynamoStream: dynamodb.StreamViewType.NEW_IMAGE,
    });
    this.readTable = new dynamodb.TableV2(this, 'ReadTable', { ...common, tableName: `mfp-${config.name}-${SERVICE}-read` });
  }
}
