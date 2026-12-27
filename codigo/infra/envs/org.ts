// The organization as it exists (created by hand on 2026-12-12, DEC-012/DEC-013) plus what ADR-0001 still asks for.
// Names of OUs, accounts, permission sets and budgets match the live ones so `cdk import` adopts them instead of
// creating copies (07-devops/infra-como-codigo §4.1).
import type { OrgConfig, PermissionSetConfig } from './_org-schema.ts';
import { envVar, PLACEHOLDER_ACCOUNTS as P } from './_vars.ts';

const awsManaged = (name: string) => `arn:aws:iam::aws:policy/${name}`;

const permissionSets: Record<string, PermissionSetConfig> = {
  ReadOnly: {
    description: 'Read-only access to every resource (day-to-day access to prod).',
    managedPolicies: [awsManaged('ReadOnlyAccess')],
    sessionDuration: 'PT8H',
  },
  Developer: {
    description: 'Power user without broad IAM: builds and tests in non-production accounts.',
    managedPolicies: [awsManaged('PowerUserAccess')],
    sessionDuration: 'PT8H',
    // PowerUserAccess has no IAM; the CDK deploys through the bootstrap roles, so only passing and reading roles is added.
    inlinePolicy: {
      Version: '2012-10-17',
      Statement: [
        { Sid: 'AssumeCdkRoles', Effect: 'Allow', Action: 'sts:AssumeRole', Resource: 'arn:aws:iam::*:role/cdk-hnb659fds-*' },
        { Sid: 'ReadIam', Effect: 'Allow', Action: ['iam:Get*', 'iam:List*'], Resource: '*' },
      ],
    },
  },
  PlatformAdmin: {
    description: 'Administers the platform in non-production and support accounts.',
    managedPolicies: [awsManaged('AdministratorAccess')],
    sessionDuration: 'PT4H',
  },
  SecurityAudit: {
    description: 'Reads security configuration for audits.',
    managedPolicies: [awsManaged('SecurityAudit')],
    sessionDuration: 'PT4H',
  },
  BreakGlass: {
    description: 'Emergency administrator: every use raises an alarm (contas-e-isolamento §3).',
    managedPolicies: [awsManaged('AdministratorAccess')],
    sessionDuration: 'PT1H',
  },
  Billing: {
    description: 'Costs, budgets and anomaly alerts in the management account (DEC-013).',
    managedPolicies: [awsManaged('job-function/Billing')],
    sessionDuration: 'PT4H',
  },
};

const rootEmailTemplate = envVar('MFP_AWS_ROOT_EMAIL_TEMPLATE', 'root+mfp-{account}@example.com');

export const org: OrgConfig = {
  region: 'us-east-1',
  organizationId: envVar('MFP_AWS_ORG_ID', 'o-placeholder00'),
  rootId: envVar('MFP_AWS_ORG_ROOT_ID', 'r-plac'),
  accounts: {
    management: envVar('MFP_AWS_ACCOUNT_MANAGEMENT', P.management),
    security: envVar('MFP_AWS_ACCOUNT_SECURITY', P.security),
    shared: envVar('MFP_AWS_ACCOUNT_SHARED', P.shared),
    dev: envVar('MFP_AWS_ACCOUNT_DEV', P.dev),
    prod: envVar('MFP_AWS_ACCOUNT_PROD', P.prod),
  },
  // OIDC subjects name the repository: it was renamed from `myfamilypal` (GitHub keeps redirecting the old name).
  // Public numeric ids (GitHub API), for the immutable OIDC subject this repository uses.
  github: { owner: 'titsch-guilherme', repo: 'my-family-pal', ownerId: '24875973', repoId: '1486175084' },
  ous: {
    security: { name: 'Security' },
    infrastructure: { name: 'Infrastructure' },
    workloads: { name: 'Workloads' },
    nonProd: { name: 'NonProd', parent: 'workloads' },
    prod: { name: 'Prod', parent: 'workloads' },
    suspended: { name: 'Suspended' },
  },
  ouIds: {
    security: envVar('MFP_AWS_OU_SECURITY', 'ou-plac-00000001'),
    infrastructure: envVar('MFP_AWS_OU_INFRASTRUCTURE', 'ou-plac-00000002'),
    workloads: envVar('MFP_AWS_OU_WORKLOADS', 'ou-plac-00000003'),
    nonProd: envVar('MFP_AWS_OU_NON_PROD', 'ou-plac-00000004'),
    prod: envVar('MFP_AWS_OU_PROD', 'ou-plac-00000005'),
    suspended: envVar('MFP_AWS_OU_SUSPENDED', 'ou-plac-00000006'),
  },
  members: {
    security: { name: 'mfp-security', ou: 'security', ciEnvironment: 'platform', bootstrapByStackSet: true },
    shared: { name: 'mfp-shared', ou: 'infrastructure', ciEnvironment: 'platform', bootstrapByStackSet: true },
    // Created before the naming of ADR-0001; renaming it to `mfp-dev` is a separate decision.
    dev: { name: 'My-family-pal-dev', ou: 'nonProd', ciEnvironment: 'dev', bootstrapByStackSet: false },
    prod: { name: 'mfp-prod', ou: 'prod', ciEnvironment: 'prod', bootstrapByStackSet: true },
  },
  rootEmail: (account) => rootEmailTemplate.replace('{account}', account),
  identityCenter: {
    instanceArn: envVar('MFP_SSO_INSTANCE_ARN', 'arn:aws:sso:::instance/ssoins-0000000000000000'),
    adminPrincipal: {
      type: envVar('MFP_SSO_ADMIN_PRINCIPAL_TYPE', 'USER') === 'GROUP' ? 'GROUP' : 'USER',
      id: envVar('MFP_SSO_ADMIN_PRINCIPAL_ID', '00000000-0000-0000-0000-000000000000'),
    },
    permissionSets: permissionSets as OrgConfig['identityCenter']['permissionSets'],
    // contas-e-isolamento §3 and 07-devops/ambientes §2, for the platform administrator. Developer has no one yet.
    assignments: [
      { permissionSet: 'PlatformAdmin', account: 'dev' },
      { permissionSet: 'PlatformAdmin', account: 'shared' },
      { permissionSet: 'ReadOnly', account: 'prod' },
      { permissionSet: 'SecurityAudit', account: 'security' },
      { permissionSet: 'SecurityAudit', account: 'prod' },
      { permissionSet: 'Billing', account: 'management' },
      { permissionSet: 'BreakGlass', account: 'prod' },
      { permissionSet: 'BreakGlass', account: 'shared' },
      { permissionSet: 'BreakGlass', account: 'security' },
      { permissionSet: 'BreakGlass', account: 'management' },
    ],
  },
  guardrails: {
    // Moves to `nonprod` and then `all` only with the owner's explicit approval (SCPs can lock access).
    stage: 'all',
    allowedRegions: ['us-east-1'],
    modelRegions: ['us-east-1', 'us-east-2', 'us-west-2'],
    attachments: {
      'deny-leave-organization': ['root'],
      'protect-audit-trail': ['root'],
      'region-allowlist': ['root'],
      'protect-baseline-roles': ['root'],
      'deny-iam-users-and-keys': ['workloads'],
      'deny-root-user': ['workloads', 'infrastructure', 'security'],
      'deny-public-s3': ['workloads'],
      'protect-kms-keys': ['prod'],
      'deny-all': ['suspended'],
      'org-only-access': ['workloads', 'security'],
      'enforce-tls': ['root'],
      'required-tags': ['workloads'],
    },
  },
  billing: {
    alertEmail: envVar('MFP_BILLING_ALERT_EMAIL', 'billing@example.com'),
    budgets: [
      { name: 'mfp-dev-mensal', account: 'dev', monthlyUsd: 40, alertsPercentActual: [50, 80, 100], alertsPercentForecast: [100] },
      { name: 'mfp-prod-mensal', account: 'prod', monthlyUsd: 50, alertsPercentActual: [50, 80, 100], alertsPercentForecast: [100] },
    ],
    anomaly: { monitorName: 'Default-Services-Monitor', subscriptionName: 'Default-Services-Subscription', thresholdUsd: 5, thresholdPercent: 40 },
  },
  security: {
    alertEmail: envVar('MFP_SECURITY_ALERT_EMAIL', 'security@example.com'),
    trailName: 'mfp-org-trail',
    auditLogRetentionDays: 365,
    backofficeAudit: { dev: { mode: 'GOVERNANCE', retentionDays: 30 }, prod: { mode: 'COMPLIANCE', retentionDays: 731 } },
    guardDutyExtraProtections: false,
  },
  dns: {
    apex: 'my-family-pal.com',
    // Public data (answered by any DNS query): the zone of `mfp-dev-dns`.
    delegations: {
      dev: ['ns-1143.awsdns-14.org', 'ns-1963.awsdns-53.co.uk', 'ns-783.awsdns-33.net', 'ns-82.awsdns-10.com'],
    },
  },
};
