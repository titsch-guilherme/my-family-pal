// `mfp-<env>-svc-notificacoes-data`: the only table of the notifications service (ADR-0089), which both sides read: the
// choices of a person emit no event, so there is nothing to project. Streams for the outbox, `expiresAt` for what is
// already sent. Also the key of the titles of the reminders: whoever asks for one encrypts, only the delivery decrypts
// (RNF-PRIV-019).
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'notificacoes';

export class NotificacoesDataStack extends Stack {
  readonly writeTable: dynamodb.TableV2;
  readonly reminderKey: kms.Key;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, props: StackProps) {
    super(scope, id, props);
    const removalPolicy = config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY;
    this.writeTable = new dynamodb.TableV2(this, 'WriteTable', {
      tableName: `mfp-${config.name}-${SERVICE}-write`,
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      deletionProtection: config.data.deletionProtection,
      removalPolicy,
      timeToLiveAttribute: 'expiresAt',
      dynamoStream: dynamodb.StreamViewType.NEW_IMAGE,
    });
    this.reminderKey = new kms.Key(this, 'ReminderKey', {
      alias: `alias/mfp-${config.name}-${SERVICE}-reminders`,
      description: `My Family Pal ${config.name}: titles of the reminders (ADR-0089)`,
      enableKeyRotation: true,
      pendingWindow: Duration.days(7),
      removalPolicy,
    });
  }
}
