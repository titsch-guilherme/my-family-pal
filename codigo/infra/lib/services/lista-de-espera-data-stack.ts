// `mfp-<env>-svc-lista-de-espera-data`: the waitlist's write table (ADR-0020, ADR-0037 §3) and the secret of the email
// hash and link tokens. Stateful, apart from the functions. No read table: the list has no query contract.
import { RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'lista-de-espera';

/** Name of the HMAC secret of the email hash and link tokens; the service stack reads it by name (no export). */
export const waitlistSecretName = (env: string): string => `mfp/${env}/waitlist/hmac-secret`;

export class ListaDeEsperaDataStack extends Stack {
  readonly writeTable: dynamodb.TableV2;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, props: StackProps) {
    super(scope, id, props);
    this.writeTable = new dynamodb.TableV2(this, 'WriteTable', {
      tableName: `mfp-${config.name}-${SERVICE}-write`,
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      deletionProtection: config.data.deletionProtection,
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
      // Pending entries and their lookups expire 7 days after the request (RN-LND-ESPERA-005); outbox after 90 days.
      timeToLiveAttribute: 'expiresAt',
      dynamoStream: dynamodb.StreamViewType.NEW_IMAGE,
    });
    new secretsmanager.Secret(this, 'HmacSecret', {
      secretName: waitlistSecretName(config.name),
      description: `My Family Pal ${config.name}: HMAC key of the waitlist email hash and link tokens (ADR-0037)`,
      encryptionKey: key,
      generateSecretString: { passwordLength: 64, excludePunctuation: true },
      // Rotating it would break every link already sent and every email lookup: kept with the data.
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    });
  }
}
