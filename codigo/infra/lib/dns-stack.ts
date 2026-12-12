// `mfp-<env>-dns`: the environment's own hosted zone (`dev.my-family-pal.com`). The apex zone stays at the registrar
// (GoDaddy) until the `mfp-shared` account exists (07-devops/dominio-e-dns); the registrar delegates this subdomain
// with four NS records (output `NameServers`), added once by hand with `gddy dns add ... --type NS` after approval.
import { CfnOutput, Fn, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as route53 from 'aws-cdk-lib/aws-route53';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

export class DnsStack extends Stack {
  readonly zone: route53.PublicHostedZone;

  constructor(scope: Construct, id: string, config: EnvConfig, props: StackProps) {
    super(scope, id, props);
    this.zone = new route53.PublicHostedZone(this, 'Zone', {
      zoneName: new URL(config.domain.origin).hostname,
      comment: `My Family Pal ${config.name} (delegated from the registrar)`,
    });
    this.zone.applyRemovalPolicy(RemovalPolicy.RETAIN);
    new CfnOutput(this, 'NameServers', { value: Fn.join(' ', this.zone.hostedZoneNameServers ?? []) });
    new CfnOutput(this, 'ZoneId', { value: this.zone.hostedZoneId });
  }
}
