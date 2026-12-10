// `mfp-<env>-data`: the environment's KMS key (07-devops/infra-como-codigo §2, `data`). Stateful: kept apart from the
// stacks without state. Used for the invite tokens (ADR-0041) and the service tables.
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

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
  }
}
