// Custom domain of an Amplify app whose zone is the apex zone of mfp-shared (prod): the site on the apex and `www`, and
// the backoffice on `admin`. `AWS::Amplify::Domain` only writes records in a zone of its own account.
import { CfnOutput, CustomResource, Duration, Fn, type Stack } from 'aws-cdk-lib';
import type * as amplify from 'aws-cdk-lib/aws-amplify';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as cr from 'aws-cdk-lib/custom-resources';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import type { ApexZoneRef } from './apex-zone.ts';
import { infraFunction } from './paths.ts';
import { retainInProd } from './removal.ts';

export interface AmplifyApexDomainProps {
  readonly app: amplify.CfnApp;
  readonly branch: string;
  readonly zone: ApexZoneRef;
  /** The apex, or a name under it that the writer role may change (lib/platform/shared-dns-stack.ts). */
  readonly domain: string;
  readonly prefixes: readonly string[];
  /** Start of the names of the two functions. */
  readonly functionPrefix: string;
  /** The branch must have its first deployment before the domain points at it. */
  readonly after: Construct;
}

/**
 * A Provider (onEvent + isComplete, up to 2 hours while the certificate validates) creates the association and writes
 * the records through the writer role.
 */
export function amplifyApexDomain(scope: Stack, config: EnvConfig, props: AmplifyApexDomainProps): void {
  const { app, zone, functionPrefix: name } = props;
  const handler = (id: string, entry: 'onEvent' | 'isComplete') =>
    new lambda.Function(scope, id, {
      functionName: `${name}-${entry.toLowerCase()}`,
      runtime: lambda.Runtime.NODEJS_26_X,
      architecture: lambda.Architecture.ARM_64,
      tracing: lambda.Tracing.ACTIVE,
      code: lambda.Code.fromAsset(infraFunction('amplify-apex-domain')),
      handler: `index.${entry}`,
      memorySize: 256,
      timeout: Duration.minutes(2),
      logGroup: new logs.LogGroup(scope, `${id}Logs`, {
        logGroupName: `/aws/lambda/${name}-${entry.toLowerCase()}`,
        retention: config.observability.logRetentionDays,
        removalPolicy: retainInProd(config),
      }),
    });
  const onEvent = handler('DomainOnEvent', 'onEvent');
  const isComplete = handler('DomainIsComplete', 'isComplete');
  const domainArn = Fn.join('', [app.attrArn, '/domains/*']);
  for (const fn of [onEvent, isComplete]) {
    fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['amplify:GetDomainAssociation', 'amplify:CreateDomainAssociation', 'amplify:UpdateDomainAssociation', 'amplify:DeleteDomainAssociation'], resources: [app.attrArn, domainArn] }));
    fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['sts:AssumeRole'], resources: [zone.writerRoleArn] }));
  }
  // Amplify checks, with the permissions of whoever created the association, whether the domain has a hosted zone in
  // this account (`route53:ListHostedZones`, account-wide only). The Amplify-managed certificate needs no ACM
  // permission of the caller (checked in dev on 2026-12-13, DEC-163).
  onEvent.addToRolePolicy(new iam.PolicyStatement({ actions: ['route53:ListHostedZones'], resources: ['*'] }));
  // `CustomResourceProvider` prefix: the framework functions of the provider are CDK's own (ObservabilityGuard scope).
  const provider = new cr.Provider(scope, 'CustomResourceProviderApexDomain', {
    onEventHandler: onEvent,
    isCompleteHandler: isComplete,
    queryInterval: Duration.minutes(1),
    totalTimeout: Duration.hours(2),
    logGroup: new logs.LogGroup(scope, 'DomainProviderLogs', { retention: config.observability.logRetentionDays, removalPolicy: retainInProd(config) }),
  });
  const domain = new CustomResource(scope, 'ApexDomain', {
    serviceToken: provider.serviceToken,
    resourceType: 'Custom::AmplifyApexDomain',
    properties: {
      AppId: app.attrAppId,
      DomainName: props.domain,
      // Only when it is not the domain itself, so that the resource of the apex keeps the properties it was created with.
      ...(props.domain === zone.name ? {} : { ZoneName: zone.name }),
      BranchName: props.branch,
      Prefixes: props.prefixes,
      WriterRoleArn: zone.writerRoleArn,
    },
  });
  domain.node.addDependency(props.after);
  new CfnOutput(scope, 'DomainStatus', { value: domain.getAttString('Status') });
}
