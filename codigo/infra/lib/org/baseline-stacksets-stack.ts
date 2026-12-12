// `mfp-org-baseline` (management account): StackSets with service-managed permissions that reach every member account
// (07-devops/infra-como-codigo §4):
// - `mfp-cdk-bootstrap`: the `cdk bootstrap` template (lib/baseline/cdk-bootstrap-template.yaml, regenerated with
//   `pnpm bootstrap-template`) in the accounts with `bootstrapByStackSet`; dev was bootstrapped by hand and is left out,
//   because the fixed names of the bootstrap resources would clash.
// - `mfp-baseline`: OIDC, CI roles, S3 Block Public Access and alert forwarding (lib/baseline/baseline-stack.ts), with
//   the GitHub Environment of each account as a parameter.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Stack, type StackProps } from 'aws-cdk-lib';
import * as cloudformation from 'aws-cdk-lib/aws-cloudformation';
import type { Construct } from 'constructs';
import type { MemberKey, OrgConfig } from '../../envs/_org-schema.ts';
import { baselineTemplate } from '../baseline/baseline-stack.ts';
import { ALERT_BUS_NAME } from '../baseline/security-events.ts';

export const BOOTSTRAP_TEMPLATE = join(import.meta.dirname, '..', 'baseline', 'cdk-bootstrap-template.yaml');

export class BaselineStackSetsStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    const members = Object.keys(config.members) as MemberKey[];
    const target = (key: MemberKey) => ({
      organizationalUnitIds: [config.ouIds[config.members[key].ou]],
      accounts: [config.accounts[key]],
      accountFilterType: 'INTERSECTION',
    });
    const common = {
      permissionModel: 'SERVICE_MANAGED',
      callAs: 'SELF',
      capabilities: ['CAPABILITY_NAMED_IAM'],
      autoDeployment: { enabled: true, retainStacksOnAccountRemoval: true },
      managedExecution: { Active: true },
      operationPreferences: { failureToleranceCount: 0, maxConcurrentCount: 1, regionConcurrencyType: 'SEQUENTIAL' },
    };

    const bootstrapped = members.filter((key) => config.members[key].bootstrapByStackSet);
    const bootstrap = new cloudformation.CfnStackSet(this, 'CdkBootstrap', {
      ...common,
      stackSetName: 'mfp-cdk-bootstrap',
      description: 'CDK bootstrap (qualifier hnb659fds) of the member accounts.',
      // New accounts are bootstrapped when they are added to `bootstrapByStackSet`, not automatically.
      autoDeployment: { enabled: false },
      templateBody: readFileSync(BOOTSTRAP_TEMPLATE, 'utf8'),
      parameters: [
        { parameterKey: 'CloudFormationExecutionPolicies', parameterValue: 'arn:aws:iam::aws:policy/AdministratorAccess' },
        { parameterKey: 'PublicAccessBlockConfiguration', parameterValue: 'true' },
      ],
      stackInstancesGroup: bootstrapped.map((key) => ({ regions: [config.region], deploymentTargets: target(key) })),
    });

    const baseline = new cloudformation.CfnStackSet(this, 'Baseline', {
      ...common,
      stackSetName: 'mfp-baseline',
      description: 'Account baseline: GitHub OIDC and CI roles, S3 Block Public Access, security alert forwarding.',
      templateBody: baselineTemplate({
        githubOwner: config.github.owner,
        githubRepo: config.github.repo,
        githubOwnerId: config.github.ownerId,
        githubRepoId: config.github.repoId,
        securityAccount: config.accounts.security,
        alertBusName: ALERT_BUS_NAME,
      }),
      stackInstancesGroup: members.map((key) => ({
        regions: [config.region],
        deploymentTargets: target(key),
        parameterOverrides: [{ parameterKey: 'CiEnvironment', parameterValue: config.members[key].ciEnvironment }],
      })),
    });
    baseline.addResourceDependency(bootstrap);
  }
}
