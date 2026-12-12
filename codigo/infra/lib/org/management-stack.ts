// `mfp-org-management` (management account): what the member-account baseline gives the other accounts, for the
// management account itself, which StackSets never reach: GitHub OIDC with `mfp-ci-plan` (diff of the `org` app on pull
// requests) and `mfp-ci-deploy` (GitHub Environment `org`, with required reviewers), plus the organization trail
// (ADR-0001 §7; first copy of management events, no data events) delivered to the log archive in mfp-security, and the
// alarms on root sign-in, BreakGlass and guardrail changes forwarded to the alert bus there.
import { Stack, type StackProps } from 'aws-cdk-lib';
import * as cloudtrail from 'aws-cdk-lib/aws-cloudtrail';
import * as events from 'aws-cdk-lib/aws-events';
import * as iam from 'aws-cdk-lib/aws-iam';
import type { Construct } from 'constructs';
import type { OrgConfig } from '../../envs/_org-schema.ts';
import { CiAccess } from '../baseline/ci-access.ts';
import { ALERT_BUS_NAME, managementAlertPatterns, securityAlertPatterns } from '../baseline/security-events.ts';
import { auditBucketName, auditKeyAlias } from '../platform/names.ts';

export class ManagementStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    const security = config.accounts.security;

    new CiAccess(this, 'Ci', { githubOwner: config.github.owner, githubRepo: config.github.repo, githubOwnerId: config.github.ownerId, githubRepoId: config.github.repoId, deployEnvironment: 'org' });

    new cloudtrail.CfnTrail(this, 'OrganizationTrail', {
      trailName: config.security.trailName,
      isLogging: true,
      isOrganizationTrail: true,
      isMultiRegionTrail: true,
      includeGlobalServiceEvents: true,
      enableLogFileValidation: true,
      s3BucketName: auditBucketName(security),
      kmsKeyId: `arn:${this.partition}:kms:${this.region}:${security}:${auditKeyAlias}`,
    });

    const alertBus = `arn:${this.partition}:events:${this.region}:${security}:event-bus/${ALERT_BUS_NAME}`;
    const forwarder = new iam.Role(this, 'AlertForwarderRole', {
      roleName: 'mfp-org-alert-forwarder',
      assumedBy: new iam.ServicePrincipal('events.amazonaws.com'),
      inlinePolicies: {
        put: new iam.PolicyDocument({ statements: [new iam.PolicyStatement({ actions: ['events:PutEvents'], resources: [alertBus] })] }),
      },
    });
    for (const [name, pattern] of Object.entries({ ...securityAlertPatterns, ...managementAlertPatterns })) {
      new events.CfnRule(this, `Forward-${name}`, {
        name: `mfp-org-forward-${name}`,
        description: `Forwards ${name} to the alert bus in mfp-security.`,
        eventPattern: pattern,
        targets: [{ id: 'alert-bus', arn: alertBus, roleArn: forwarder.roleArn }],
      });
    }
  }
}
