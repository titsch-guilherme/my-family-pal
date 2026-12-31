// `mfp-<env>-svc-tarefas-e-calendario-data`: tables of the tasks and calendar service (ADR-0020), the same keys the local environment creates
// (codigo/ambiente-local/src/bootstrap.ts): PK/SK, on demand, encrypted with the environment's customer managed key;
// the write table has Streams for the outbox. Also the key of the links and tokens of the connected calendars, apart from
// the environment's, so that who reads the tables does not read them (ADR-0088, RNF-SEG-021).
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'tarefas-e-calendario';

export class TarefasECalendarioDataStack extends Stack {
  readonly writeTable: dynamodb.TableV2;
  readonly readTable: dynamodb.TableV2;
  readonly calendarKey: kms.Key;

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
      // The mark of a deleted family (30 days, DIV-2347) expires through `expiresAt`.
      timeToLiveAttribute: 'expiresAt',
    });
    this.calendarKey = new kms.Key(this, 'CalendarKey', {
      alias: `alias/mfp-${config.name}-${SERVICE}-calendars`,
      description: `My Family Pal ${config.name}: links and tokens of the connected calendars (ADR-0088)`,
      enableKeyRotation: true,
      pendingWindow: Duration.days(7),
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    });
  }
}
