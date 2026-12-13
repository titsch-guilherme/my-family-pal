// `mfp-<env>-data`: the environment's KMS key (07-devops/infra-como-codigo §2, `data`). Stateful: kept apart from the
// stacks without state. Used for the invite tokens (ADR-0041) and the service tables.
// Also the environment's pseudonymization secret: the HMAC key of `actor_hash`/`family_hash` in every service log
// (padroes-obrigatorios §1, "segredo por ambiente"); generated here, never in the repository.
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

/** Name of the environment's pseudonymization secret; the service stacks read it by name (no cross-stack export). */
export const pseudonymSecretName = (env: string): string => `mfp/${env}/observability/pseudonym-secret`;

export class DataStack extends Stack {
  readonly key: kms.Key;

  constructor(scope: Construct, id: string, config: EnvConfig, props: StackProps) {
    super(scope, id, props);
    this.key = new kms.Key(this, 'EnvKey', {
      alias: `alias/mfp-${config.name}`,
      description: `My Family Pal ${config.name}: data and invite tokens (ADR-0041)`,
      enableKeyRotation: true,
      pendingWindow: Duration.days(7),
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    });
    new secretsmanager.Secret(this, 'PseudonymSecret', {
      secretName: pseudonymSecretName(config.name),
      description: `My Family Pal ${config.name}: HMAC key of actor_hash/family_hash in the service logs`,
      encryptionKey: this.key,
      generateSecretString: { passwordLength: 48, excludePunctuation: true },
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    });
  }
}
