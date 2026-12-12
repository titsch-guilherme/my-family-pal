// Account baseline (07-devops/infra-como-codigo §2, `baseline`), deployed to every member account by the
// `mfp-org-baseline` StackSet, never by hand: GitHub OIDC and the CI roles, S3 Block Public Access of the account, and
// forwarding of the security events of the account (root sign-in, BreakGlass use) to the alert bus in mfp-security.
// It is synthesized on its own (no assets, no bootstrap) and embedded as the StackSet template.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, BootstraplessSynthesizer, CfnParameter, Stack } from 'aws-cdk-lib';
import * as events from 'aws-cdk-lib/aws-events';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { CfnCustomResource } from 'aws-cdk-lib';
import type { Construct } from 'constructs';
import { CiAccess } from './ci-access.ts';
import { securityAlertPatterns } from './security-events.ts';

export interface BaselineProps {
  readonly githubOwner: string;
  readonly githubRepo: string;
  readonly securityAccount: string;
  readonly alertBusName: string;
}

/** Sets the account-level S3 Block Public Access (no CloudFormation resource exists for it). */
const BLOCK_PUBLIC_ACCESS_CODE = `
import boto3, cfnresponse
def handler(event, context):
    try:
        if event['RequestType'] != 'Delete':
            boto3.client('s3control').put_public_access_block(
                AccountId=event['ResourceProperties']['AccountId'],
                PublicAccessBlockConfiguration={'BlockPublicAcls': True, 'IgnorePublicAcls': True,
                                                'BlockPublicPolicy': True, 'RestrictPublicBuckets': True})
        cfnresponse.send(event, context, cfnresponse.SUCCESS, {}, 'account-public-access-block')
    except Exception as error:
        print(error)
        cfnresponse.send(event, context, cfnresponse.FAILED, {}, 'account-public-access-block')
`;

export class BaselineStack extends Stack {
  constructor(scope: Construct, id: string, props: BaselineProps) {
    super(scope, id, { synthesizer: new BootstraplessSynthesizer(), description: 'My Family Pal account baseline (ADR-0001, ADR-0009)' });

    const environment = new CfnParameter(this, 'CiEnvironment', {
      type: 'String',
      default: 'none',
      description: 'GitHub Environment allowed to assume mfp-ci-deploy in this account.',
    });

    new CiAccess(this, 'Ci', {
      githubOwner: props.githubOwner,
      githubRepo: props.githubRepo,
      deployEnvironment: environment.valueAsString,
    });

    const bpaRole = new iam.Role(this, 'PublicAccessBlockRole', {
      roleName: 'mfp-org-public-access-block',
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole')],
      inlinePolicies: {
        bpa: new iam.PolicyDocument({
          statements: [new iam.PolicyStatement({ actions: ['s3:PutAccountPublicAccessBlock'], resources: ['*'] })],
        }),
      },
    });
    const bpaFunction = new lambda.CfnFunction(this, 'PublicAccessBlockFunction', {
      functionName: 'mfp-org-public-access-block',
      runtime: 'python3.13',
      handler: 'index.handler',
      timeout: 30,
      role: bpaRole.roleArn,
      code: { zipFile: BLOCK_PUBLIC_ACCESS_CODE },
    });
    new CfnCustomResource(this, 'AccountPublicAccessBlock', { serviceToken: bpaFunction.attrArn }).addPropertyOverride(
      'AccountId',
      this.account,
    );

    const alertBus = `arn:${this.partition}:events:${this.region}:${props.securityAccount}:event-bus/${props.alertBusName}`;
    const forwarder = new iam.Role(this, 'AlertForwarderRole', {
      roleName: 'mfp-org-alert-forwarder',
      assumedBy: new iam.ServicePrincipal('events.amazonaws.com'),
      inlinePolicies: {
        put: new iam.PolicyDocument({ statements: [new iam.PolicyStatement({ actions: ['events:PutEvents'], resources: [alertBus] })] }),
      },
    });
    for (const [name, pattern] of Object.entries(securityAlertPatterns)) {
      new events.CfnRule(this, `Forward-${name}`, {
        name: `mfp-org-forward-${name}`,
        description: `Forwards ${name} to the alert bus in mfp-security.`,
        eventPattern: pattern,
        targets: [{ id: 'alert-bus', arn: alertBus, roleArn: forwarder.roleArn }],
      });
    }
  }
}

/** The CloudFormation template of the baseline, as the StackSet receives it. */
export const baselineTemplate = (props: BaselineProps): string => {
  // A separate app in a scratch directory, so it does not write into the cloud assembly of the app that embeds it.
  const outdir = mkdtempSync(join(tmpdir(), 'mfp-baseline-'));
  try {
    const app = new App({ outdir, analyticsReporting: false });
    const stack = new BaselineStack(app, 'mfp-baseline', props);
    return JSON.stringify(app.synth().getStackByName(stack.stackName).template);
  } finally {
    rmSync(outdir, { recursive: true, force: true });
  }
};
