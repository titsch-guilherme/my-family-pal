// Organization and platform apps (ADR-0001): the rules that must hold whatever the live ids are.
// Runs with MFP_PLACEHOLDER_IDS=1 (vitest.config.ts), so no real account id is needed.
import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { validateOrg, type OrgConfig } from '../envs/_org-schema.ts';
import { org } from '../envs/org.ts';
import { baselineTemplate } from '../lib/baseline/baseline-stack.ts';
import { PLAN_DENIED_READS } from '../lib/baseline/ci-access.ts';
import { BaselineStackSetsStack } from '../lib/org/baseline-stacksets-stack.ts';
import { BillingStack } from '../lib/org/billing-stack.ts';
import { GuardrailsStack, policyTargets } from '../lib/org/guardrails-stack.ts';
import { logicalId } from '../lib/org/ids.ts';
import { IdentityCenterStack } from '../lib/org/identity-center-stack.ts';
import { guardrailPolicies } from '../lib/org/policies.ts';
import { OrgStructureStack } from '../lib/org/structure-stack.ts';
import { SecurityAuditStack } from '../lib/platform/security-audit-stack.ts';
import { SharedDnsStack } from '../lib/platform/shared-dns-stack.ts';
import { SharedLoadStack } from '../lib/platform/shared-load-stack.ts';

const config = validateOrg(org);
const env = { account: config.accounts.management, region: 'us-east-1' };
const template = (make: (app: App) => unknown) => {
  const app = new App();
  const stack = make(app) as import('aws-cdk-lib').Stack;
  return Template.fromStack(stack);
};
const withStage = (stage: OrgConfig['guardrails']['stage']): OrgConfig => ({ ...config, guardrails: { ...config.guardrails, stage } });

describe('organization config', () => {
  it('refuses write access to prod day to day', () => {
    const bad = { ...config, identityCenter: { ...config.identityCenter, assignments: [{ permissionSet: 'PlatformAdmin', account: 'prod' }] } } as OrgConfig;
    expect(() => validateOrg(bad)).toThrow(/prod has no write access/);
  });
  it('refuses another region', () => {
    expect(() => validateOrg({ ...config, guardrails: { ...config.guardrails, allowedRegions: ['sa-east-1'] } })).toThrow(/ADR/);
  });
  it('refuses a model outside the United States (DEC-1001)', () => {
    expect(() => validateOrg({ ...config, guardrails: { ...config.guardrails, modelRegions: ['us-east-1', 'eu-west-1'] } })).toThrow(/DEC-1001/);
  });
});

describe('mfp-org-structure', () => {
  const t = template((app) => new OrgStructureStack(app, 'mfp-org-structure', config, { env }));
  it('keeps the logical ids the import mapping uses and retains everything', () => {
    for (const key of Object.keys(config.ous) as (keyof typeof config.ous)[]) {
      expect(t.toJSON().Resources[logicalId.ou(key)]).toMatchObject({ DeletionPolicy: 'Retain', UpdateReplacePolicy: 'Retain' });
    }
    for (const key of Object.keys(config.members) as (keyof typeof config.members)[]) {
      expect(t.toJSON().Resources[logicalId.account(key)]).toMatchObject({ Type: 'AWS::Organizations::Account', DeletionPolicy: 'Retain' });
    }
  });
  it('nests NonProd and Prod under Workloads', () => {
    t.hasResourceProperties('AWS::Organizations::OrganizationalUnit', { Name: 'NonProd', ParentId: { 'Fn::GetAtt': [logicalId.ou('workloads'), 'Id'] } });
  });
  it('emits no outputs (an import cannot add them)', () => {
    expect(t.toJSON().Outputs ?? {}).toEqual({});
  });
});

describe('mfp-org-identity and mfp-org-billing', () => {
  it('creates the permission sets of ADR-0001 with short BreakGlass sessions', () => {
    const t = template((app) => new IdentityCenterStack(app, 'i', config, { env }));
    t.resourceCountIs('AWS::SSO::PermissionSet', 6);
    t.hasResourceProperties('AWS::SSO::PermissionSet', { Name: 'BreakGlass', SessionDuration: 'PT1H' });
    t.resourceCountIs('AWS::SSO::Assignment', config.identityCenter.assignments.length);
  });
  it('keeps the budgets of dev (US$ 40) and prod (US$ 50) with the four alerts', () => {
    const t = template((app) => new BillingStack(app, 'b', config, { env }));
    for (const [name, amount] of [['mfp-dev-mensal', 40], ['mfp-prod-mensal', 50]] as const) {
      t.hasResourceProperties('AWS::Budgets::Budget', {
        Budget: Match.objectLike({ BudgetName: name, BudgetLimit: { Amount: amount, Unit: 'USD' } }),
        NotificationsWithSubscribers: Match.arrayWith([Match.objectLike({ Notification: Match.objectLike({ NotificationType: 'FORECASTED', Threshold: 100 }) })]),
      });
    }
  });
});

describe('guardrails', () => {
  it('fits the size limit of Organizations policies', () => {
    for (const policy of guardrailPolicies(config)) expect(JSON.stringify(policy.content).length, policy.key).toBeLessThan(5120);
  });
  it('attaches nothing while detached', () => {
    const t = template((app) => new GuardrailsStack(app, 'g', withStage('detached'), { env }));
    t.allResourcesProperties('AWS::Organizations::Policy', { TargetIds: [] });
  });
  it('tries everything on NonProd first, and deny-all only on Suspended', () => {
    const c = withStage('nonprod');
    expect(policyTargets(c, 'region-allowlist')).toEqual([c.ouIds.nonProd]);
    expect(policyTargets(c, 'deny-all')).toEqual([c.ouIds.suspended]);
  });
  it('attaches each policy to its own targets at stage all', () => {
    const c = withStage('all');
    expect(policyTargets(c, 'deny-leave-organization')).toEqual([c.rootId]);
    expect(policyTargets(c, 'protect-kms-keys')).toEqual([c.ouIds.prod]);
  });
  it('only allows us-east-1, and the calls to a model that a US profile spreads from there (DEC-1004)', () => {
    const region = guardrailPolicies(config).find((p) => p.key === 'region-allowlist')!;
    const [others, models, ...rest] = region.content['Statement'] as Record<string, any>[];
    expect(rest).toEqual([]);
    expect(others).toMatchObject({
      Effect: 'Deny',
      Resource: '*',
      Condition: {
        StringNotEquals: { 'aws:RequestedRegion': ['us-east-1'] },
        ArnNotLike: { 'bedrock:InferenceProfileArn': ['arn:aws:bedrock:us-east-1:*:inference-profile/us.*'] },
      },
    });
    expect(others!['NotAction'].filter((action: string) => action.startsWith('bedrock'))).toEqual(['bedrock:ApplyGuardrail']);
    expect(models).toEqual({
      Sid: 'DenyModelsElsewhere',
      Effect: 'Deny',
      Action: ['bedrock:InvokeModel*', 'bedrock:ApplyGuardrail'],
      Resource: '*',
      Condition: { StringNotEquals: { 'aws:RequestedRegion': ['us-east-1', 'us-east-2', 'us-west-2'] } },
    });
  });
});

describe('baseline', () => {
  const baseline = JSON.parse(baselineTemplate({ githubOwner: 'o', githubRepo: 'r', githubOwnerId: '1', githubRepoId: '2', securityAccount: config.accounts.security, alertBusName: 'b' }));
  const role = (name: string) => Object.values<any>(baseline.Resources).find((r) => r.Properties?.RoleName === name);
  it('lets only the GitHub Environment of the account assume the deploy role', () => {
    const trust = JSON.stringify(role('mfp-ci-deploy').Properties.AssumeRolePolicyDocument);
    expect(trust).toContain('repo:o/r:environment:');
    expect(trust).toContain('repo:o@1/r@2:environment:');
    expect(trust).not.toContain('pull_request');
  });
  it('keeps user data away from the plan role', () => {
    const policy = JSON.stringify(role('mfp-ci-plan').Properties.Policies);
    for (const action of ['dynamodb:Query', 'dynamodb:Scan', 'kms:Decrypt', 'secretsmanager:GetSecretValue']) expect(policy).toContain(action);
    expect(PLAN_DENIED_READS).toContain('logs:GetLogEvents');
  });
  it('denies the plan role the function configuration, parameters, traces and RUM data, and no lookup role (TRV-019)', () => {
    const statements = role('mfp-ci-plan').Properties.Policies.flatMap((p: any) => p.PolicyDocument.Statement);
    const denied = statements.filter((s: any) => s.Effect === 'Deny').flatMap((s: any) => [s.Action].flat());
    for (const action of [
      'lambda:GetFunctionConfiguration',
      'ssm:GetParameter',
      'ssm:GetParameters',
      'ssm:GetParametersByPath',
      'rum:GetAppMonitorData',
      'xray:BatchGetTraces',
      'xray:GetTraceSummaries',
    ]) {
      expect(denied).toContain(action);
    }
    const assumable = statements.filter((s: any) => s.Effect === 'Allow' && [s.Action].flat().includes('sts:AssumeRole'));
    expect(assumable).toEqual([]);
  });
  it('leaves the plan role only the CDK bootstrap version among the SSM parameters, for cdk diff', () => {
    const statements = role('mfp-ci-plan').Properties.Policies.flatMap((p: any) => p.PolicyDocument.Statement);
    const ssm = statements.find((s: any) => s.Sid === 'NoParameterReadsOutsideCdkBootstrap');
    expect(ssm).toMatchObject({ Effect: 'Deny', Action: ['ssm:GetParameter', 'ssm:GetParameters'] });
    expect(ssm.Resource).toBeUndefined();
    expect(JSON.stringify(ssm.NotResource)).toContain(':parameter/cdk-bootstrap/hnb659fds/version');
  });
  it('has no asset, so it can be a StackSet template', () => {
    const resources = Object.values<any>(baseline.Resources);
    expect(resources.filter((r) => r.Metadata?.['aws:asset:path'])).toEqual([]);
    expect(resources.filter((r) => r.Properties?.Code?.S3Bucket)).toEqual([]);
  });
  it('bootstraps by StackSet only the accounts not bootstrapped by hand', () => {
    const t = template((app) => new BaselineStackSetsStack(app, 's', config, { env }));
    const sets = t.findResources('AWS::CloudFormation::StackSet');
    const bootstrap = Object.values<any>(sets).find((s) => s.Properties.StackSetName === 'mfp-cdk-bootstrap');
    const accounts = bootstrap.Properties.StackInstancesGroup.flatMap((g: any) => g.DeploymentTargets.Accounts);
    expect(accounts).not.toContain(config.accounts.dev);
    expect(accounts).toContain(config.accounts.prod);
  });
});

describe('platform', () => {
  it('keeps the audit logs private, versioned and encrypted', () => {
    const t = template((app) => new SecurityAuditStack(app, 'a', config, { env: { account: config.accounts.security, region: 'us-east-1' } }));
    t.hasResourceProperties('AWS::S3::Bucket', {
      VersioningConfiguration: { Status: 'Enabled' },
      PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true },
      BucketEncryption: Match.objectLike({ ServerSideEncryptionConfiguration: [Match.objectLike({ ServerSideEncryptionByDefault: Match.objectLike({ SSEAlgorithm: 'aws:kms' }) })] }),
    });
    t.hasResourceProperties('AWS::AccessAnalyzer::Analyzer', { Type: 'ORGANIZATION' });
  });
  it('lets EventBridge use the audit key only for the alert topic, and publish to it', () => {
    const t = template((app) => new SecurityAuditStack(app, 'a', config, { env: { account: config.accounts.security, region: 'us-east-1' } }));
    type Statement = { Principal: { Service?: string }; Action: unknown; Condition?: { StringEquals?: Record<string, unknown> } };
    const fromEventBridge = (statements: Statement[]) => statements.filter((s) => s.Principal.Service === 'events.amazonaws.com');
    const [key] = Object.values(t.findResources('AWS::KMS::Key'));
    const keyStatements = fromEventBridge(key!.Properties.KeyPolicy.Statement);
    expect(keyStatements).toHaveLength(1);
    expect(keyStatements[0]!.Condition?.StringEquals).toHaveProperty(['kms:EncryptionContext:aws:sns:topicArn']);
    const [policy] = Object.values(t.findResources('AWS::SNS::TopicPolicy'));
    expect(fromEventBridge(policy!.Properties.PolicyDocument.Statement)).toMatchObject([{ Effect: 'Allow', Action: 'sns:Publish' }]);
  });
  it('[RF-BKO-AUDIT-003] C01/C02 keeps the operators\' trail for 2 years, written once by the archiver of the environment', () => {
    const t = template((app) => new SecurityAuditStack(app, 'a', config, { env: { account: config.accounts.security, region: 'us-east-1' } }));
    const locked = (Mode: string, Days: number) => ({ ObjectLockEnabled: true, ObjectLockConfiguration: { ObjectLockEnabled: 'Enabled', Rule: { DefaultRetention: { Mode, Days } } } });
    t.hasResourceProperties('AWS::S3::Bucket', { BucketName: `mfp-security-backoffice-audit-prod-${config.accounts.security}`, ...locked('COMPLIANCE', 731) });
    t.hasResourceProperties('AWS::S3::Bucket', { BucketName: `mfp-security-backoffice-audit-dev-${config.accounts.security}`, ...locked('GOVERNANCE', 30) });
    const writers = Object.values(t.findResources('AWS::S3::BucketPolicy'))
      .flatMap(({ Properties }) => Properties.PolicyDocument.Statement)
      .filter(({ Sid }) => Sid === 'ArchiverWrites');
    expect(writers).toHaveLength(2);
    for (const { Action, Condition } of writers) expect({ Action, Condition }).toMatchObject({ Action: 's3:PutObject', Condition: { Null: { 's3:if-none-match': 'false' } } });
    const short = { ...config, security: { ...config.security, backofficeAudit: { ...config.security.backofficeAudit, prod: { mode: 'GOVERNANCE', retentionDays: 731 } } } } as OrgConfig;
    expect(() => validateOrg(short)).toThrow(/RN-BKO-AUDIT-004/);
  });
  it('keeps the load artifacts private, read by the environments and written only by the approved workflow', () => {
    const t = template((app) => new SharedLoadStack(app, 'l', config, { env: { account: config.accounts.shared, region: 'us-east-1' } }));
    t.hasResourceProperties('AWS::S3::Bucket', {
      VersioningConfiguration: { Status: 'Enabled' },
      PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true },
    });
    const statements = Object.values<any>(t.findResources('AWS::S3::BucketPolicy')).flatMap((p) => p.Properties.PolicyDocument.Statement);
    expect(statements.filter((s) => s.Effect === 'Allow').map((s) => [s.Sid, s.Action])).toEqual([['EnvironmentsRead', 's3:GetObject']]);
    const roles = Object.values<any>(t.findResources('AWS::IAM::Role'));
    expect(roles).toHaveLength(1);
    const subjects = roles[0].Properties.AssumeRolePolicyDocument.Statement[0].Condition.StringEquals['token.actions.githubusercontent.com:sub'];
    expect(subjects.length).toBeGreaterThan(0);
    for (const subject of subjects) expect(subject).toMatch(/:environment:platform$/);
    t.hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: Match.objectLike({ Statement: [Match.objectLike({ Action: ['s3:PutObject', 's3:AbortMultipartUpload'] })] }),
    });
  });
  it('[RN-IDF-SOBRE-009] sends an e-mail when more than 100 GB of the load artifacts are downloaded in a day', () => {
    const t = template((app) => new SharedLoadStack(app, 'l', config, { env: { account: config.accounts.shared, region: 'us-east-1' } }));
    t.hasResourceProperties('AWS::S3::Bucket', { MetricsConfigurations: [{ Id: 'EntireBucket' }] });
    t.hasResourceProperties('AWS::CloudWatch::Alarm', { MetricName: 'BytesDownloaded', Statistic: 'Sum', Period: 86400, Threshold: 100e9, AlarmActions: [Match.anyValue()] });
    t.hasResourceProperties('AWS::SNS::Subscription', { Protocol: 'email', Endpoint: config.billing.alertEmail });
    // The policy of `enforceSSL` replaces the default one, so the alarm needs a statement of its own to publish.
    t.hasResourceProperties('AWS::SNS::TopicPolicy', {
      PolicyDocument: { Statement: Match.arrayWith([Match.objectLike({ Effect: 'Allow', Action: 'sns:Publish', Principal: { Service: 'cloudwatch.amazonaws.com' } })]) },
    });
  });
  it('delegates dev from the apex zone', () => {
    const t = template((app) => new SharedDnsStack(app, 'd', config, { env: { account: config.accounts.shared, region: 'us-east-1' } }));
    t.hasResourceProperties('AWS::Route53::RecordSet', { Name: 'dev.my-family-pal.com.', Type: 'NS' });
  });
  it('marks the domain as sending no e-mail', () => {
    const t = template((app) => new SharedDnsStack(app, 'd', config, { env: { account: config.accounts.shared, region: 'us-east-1' } }));
    t.hasResourceProperties('AWS::Route53::RecordSet', { Name: 'my-family-pal.com.', Type: 'MX', ResourceRecords: ['0 .'] });
    t.hasResourceProperties('AWS::Route53::RecordSet', { Name: 'my-family-pal.com.', Type: 'TXT', ResourceRecords: ['"v=spf1 -all"'] });
    t.hasResourceProperties('AWS::Route53::RecordSet', { Name: '_dmarc.my-family-pal.com.', Type: 'TXT' });
  });
});
