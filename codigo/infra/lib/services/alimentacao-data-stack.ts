// `mfp-<env>-svc-alimentacao-data`: tables of the nutrition service (ADR-0020), same keys as the local environment:
// PK/SK, on demand; the write table has Streams for the outbox and also holds the base catalog (`CATALOG#base`, ADR-0046).
import { RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'alimentacao';

export class AlimentacaoDataStack extends Stack {
  readonly writeTable: dynamodb.TableV2;
  readonly readTable: dynamodb.TableV2;
  /** Branded products (RF-ALI-ALIMENTO-020), only where the environment has them. */
  readonly brandedTable?: dynamodb.TableV2;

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
    this.readTable = new dynamodb.TableV2(this, 'ReadTable', {
      ...common,
      tableName: `mfp-${config.name}-${SERVICE}-read`,
      // Tombstones of removed records (diary entries) expire through `expiresAt` after a week.
      timeToLiveAttribute: 'expiresAt',
    });
    // Apart from the write table: the adapted data of Open Food Facts is kept separate (ODbL, ADR-0046), and a load of
    // hundreds of thousands of items must not go through the outbox stream of the families.
    if (config.brandedFoods) {
      this.brandedTable = new dynamodb.TableV2(this, 'BrandedTable', { ...common, tableName: `mfp-${config.name}-${SERVICE}-branded` });
    }
  }
}
