// GitHub Actions access to one AWS account through OIDC (ADR-0009, contas-e-isolamento §4): the identity provider and
// two roles, never an access key.
// - `mfp-ci-plan`: pull requests and `main`; reads what `cdk diff` needs and nothing with user data or secrets.
// - `mfp-ci-deploy`: only the GitHub Environment of the account (approval rules live there); it can only assume the
//   CDK bootstrap roles of its own account, which do the deploy.
import { Aws, Duration, Fn, Validations } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export const GITHUB_OIDC_HOST = 'token.actions.githubusercontent.com';
export const CDK_QUALIFIER = 'hnb659fds';

export interface CiAccessProps {
  readonly githubOwner: string;
  readonly githubRepo: string;
  /** Numeric ids of the owner and the repository, for the immutable subject (`repo:owner@id/repo@id`) GitHub issues when the repository opts in. */
  readonly githubOwnerId?: string;
  readonly githubRepoId?: string;
  /** GitHub Environment allowed to deploy (a token, when it comes from a StackSet parameter). */
  readonly deployEnvironment: string;
}

/**
 * Data-plane reads that ReadOnlyAccess allows but a CI plan never needs: personal and health data, logs, traces, RUM
 * sessions, function configuration and parameters (the dev allowlist holds e-mails; TRV-019 of code review cr01).
 * `cdk diff --method template` reads only CloudFormation templates.
 */
export const PLAN_DENIED_READS = [
  'dynamodb:GetItem', 'dynamodb:BatchGetItem', 'dynamodb:Query', 'dynamodb:Scan', 'dynamodb:GetRecords',
  'dynamodb:PartiQLSelect', 'logs:GetLogEvents', 'logs:FilterLogEvents', 'logs:StartQuery', 'logs:StartLiveTail',
  'cognito-idp:ListUsers', 'cognito-idp:AdminGetUser', 'cognito-idp:ListUsersInGroup', 'sqs:ReceiveMessage',
  'lambda:GetFunction', 'lambda:GetFunctionConfiguration', 'ssm:GetParametersByPath', 'ssm:GetParameterHistory',
  'secretsmanager:GetSecretValue', 'kms:Decrypt',
  'rum:GetAppMonitorData', 'rum:BatchGetRumMetricDefinitions', 'xray:BatchGetTraces', 'xray:GetTraceSummaries',
];

export class CiAccess extends Construct {
  readonly planRole: iam.CfnRole;
  readonly deployRole: iam.CfnRole;

  constructor(scope: Construct, id: string, props: CiAccessProps) {
    super(scope, id);
    // Both subject forms are exact, so a look-alike repository never matches; the immutable one survives renames.
    const repos = [`repo:${props.githubOwner}/${props.githubRepo}`];
    if (props.githubOwnerId && props.githubRepoId) {
      repos.push(`repo:${props.githubOwner}@${props.githubOwnerId}/${props.githubRepo}@${props.githubRepoId}`);
    }
    const subjects = (suffix: string) => repos.map((repo) => `${repo}:${suffix}`);

    const provider = new iam.CfnOIDCProvider(this, 'GithubOidc', {
      url: `https://${GITHUB_OIDC_HOST}`,
      clientIdList: ['sts.amazonaws.com'],
    });

    const trust = (subjects: string[]) => ({
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: { Federated: provider.attrArn },
          Action: 'sts:AssumeRoleWithWebIdentity',
          Condition: {
            StringEquals: { [`${GITHUB_OIDC_HOST}:aud`]: 'sts.amazonaws.com' },
            StringLike: { [`${GITHUB_OIDC_HOST}:sub`]: subjects },
          },
        },
      ],
    });
    const cdkRole = (kind: string) => `arn:${Aws.PARTITION}:iam::${Aws.ACCOUNT_ID}:role/cdk-${CDK_QUALIFIER}-${kind}-role-${Aws.ACCOUNT_ID}-${Aws.REGION}`;

    this.planRole = new iam.CfnRole(this, 'PlanRole', {
      roleName: 'mfp-ci-plan',
      description: 'GitHub Actions: cdk synth/diff on pull requests and main (read only, no user data).',
      maxSessionDuration: Duration.hours(1).toSeconds(),
      assumeRolePolicyDocument: trust([...subjects('pull_request'), ...subjects('ref:refs/heads/main')]),
      managedPolicyArns: [`arn:${Aws.PARTITION}:iam::aws:policy/ReadOnlyAccess`],
      policies: [
        {
          policyName: 'plan',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              // No `sts:AssumeRole` on the CDK lookup role: the apps use no context lookup, and that role carries
              // ReadOnlyAccess without these denials, so it would reopen every read denied here (TRV-019).
              { Sid: 'NoUserData', Effect: 'Deny', Action: PLAN_DENIED_READS, Resource: '*' },
              {
                // `cdk diff` reads the bootstrap version (`/cdk-bootstrap/<qualifier>/version`) with these credentials
                // now that the plan role does not assume the lookup role; every other parameter stays denied.
                Sid: 'NoParameterReadsOutsideCdkBootstrap',
                Effect: 'Deny',
                Action: ['ssm:GetParameter', 'ssm:GetParameters'],
                NotResource: `arn:${Aws.PARTITION}:ssm:${Aws.REGION}:${Aws.ACCOUNT_ID}:parameter/cdk-bootstrap/${CDK_QUALIFIER}/version`,
              },
              {
                Sid: 'NoObjectReadsOutsideCdkAssets',
                Effect: 'Deny',
                Action: ['s3:GetObject', 's3:GetObjectVersion'],
                NotResource: `arn:${Aws.PARTITION}:s3:::cdk-${CDK_QUALIFIER}-assets-${Aws.ACCOUNT_ID}-${Aws.REGION}/*`,
              },
            ],
          },
        },
      ],
    });

    Validations.of(this.planRole).acknowledge({
      id: 'AwsSolutions-IAM4',
      reason: 'ReadOnlyAccess follows every new service for cdk diff; data-plane reads are denied inline.',
    });

    this.deployRole = new iam.CfnRole(this, 'DeployRole', {
      roleName: 'mfp-ci-deploy',
      description: 'GitHub Actions: cdk deploy through the bootstrap roles, only from the GitHub Environment of this account.',
      maxSessionDuration: Duration.hours(1).toSeconds(),
      assumeRolePolicyDocument: trust(repos.map((repo) => Fn.join('', [`${repo}:environment:`, props.deployEnvironment]))),
      policies: [
        {
          policyName: 'deploy',
          policyDocument: {
            Version: '2012-10-17',
            Statement: [
              {
                Sid: 'CdkBootstrapRoles',
                Effect: 'Allow',
                Action: ['sts:AssumeRole', 'sts:TagSession'],
                Resource: ['deploy', 'file-publishing', 'image-publishing', 'lookup'].map(cdkRole),
              },
            ],
          },
        },
      ],
    });
  }
}
