// The role of the E2E of the MCP server in GitHub Actions (ADR-0085 §5): it reads the key of the test accounts and the id of
// the test client, and nothing else. The deploy role of the account stays able only to deploy.
import { Duration, Stack } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';
import { GITHUB } from '../envs/_github.ts';
import type { EnvConfig } from '../envs/_schema.ts';
import { GITHUB_OIDC_HOST } from './baseline/ci-access.ts';
import { memberMcpTestClientParameter } from './member-mcp-login.ts';
import { testAccountKeySecretName } from './services/identidade-familia-stack.ts';

export class E2eReader extends Construct {
  constructor(scope: Construct, id: string, config: EnvConfig) {
    super(scope, id);
    const { partition, account } = Stack.of(this);
    const { owner, repo, ownerId, repoId } = GITHUB;
    const role = new iam.Role(this, 'Role', {
      roleName: `mfp-${config.name}-ci-e2e`,
      description: 'GitHub Actions: reads what the E2E of the member MCP needs, only from the GitHub Environment of this account.',
      maxSessionDuration: Duration.hours(1),
      assumedBy: new iam.WebIdentityPrincipal(`arn:${partition}:iam::${account}:oidc-provider/${GITHUB_OIDC_HOST}`, {
        StringEquals: {
          [`${GITHUB_OIDC_HOST}:aud`]: 'sts.amazonaws.com',
          [`${GITHUB_OIDC_HOST}:sub`]: [`repo:${owner}/${repo}`, `repo:${owner}@${ownerId}/${repo}@${repoId}`].map((name) => `${name}:environment:${config.name}`),
        },
      }),
    });
    secretsmanager.Secret.fromSecretNameV2(this, 'TestKey', testAccountKeySecretName(config.name)).grantRead(role);
    ssm.StringParameter.fromStringParameterName(this, 'TestClient', memberMcpTestClientParameter(config)).grantRead(role);
  }
}
