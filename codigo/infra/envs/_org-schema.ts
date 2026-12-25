// Configuration of the AWS organization (ADR-0001, 03-arquitetura/01-sistema/07-infraestrutura/contas-e-isolamento.md).
// Read by the `org` app (management account) and the `platform` app (mfp-security, mfp-shared). The repository is
// public: account ids, organization ids, Identity Center ids and e-mail addresses come from the environment (`.env`
// locally, GitHub Environment variables in CI), never from this file.

export type OuKey = 'security' | 'infrastructure' | 'workloads' | 'nonProd' | 'prod' | 'suspended';
export type AccountKey = 'management' | 'security' | 'shared' | 'dev' | 'prod';
export type MemberKey = Exclude<AccountKey, 'management'>;
export type PermissionSetKey = 'ReadOnly' | 'Developer' | 'PlatformAdmin' | 'SecurityAudit' | 'BreakGlass' | 'Billing';
export type PolicyKey =
  | 'deny-leave-organization'
  | 'protect-audit-trail'
  | 'region-allowlist'
  | 'deny-iam-users-and-keys'
  | 'deny-root-user'
  | 'protect-baseline-roles'
  | 'deny-public-s3'
  | 'protect-kms-keys'
  | 'deny-all'
  | 'org-only-access'
  | 'enforce-tls'
  | 'required-tags';
/** Where a policy is attached: the organization root or an OU. */
export type PolicyTarget = 'root' | OuKey;

/**
 * Rollout of the guardrails (contas-e-isolamento §2: every new SCP goes to NonProd first, is watched for a few days and
 * only then goes up). `detached` creates the policies without attaching them; `nonprod` attaches every policy only to
 * the NonProd and Suspended OUs; `all` attaches every policy to its own targets.
 */
export type GuardrailsStage = 'detached' | 'nonprod' | 'all';

export interface OuConfig {
  readonly name: string;
  /** Parent OU; undefined = organization root. */
  readonly parent?: OuKey;
}

export interface MemberAccountConfig {
  /** Current account name in Organizations (the dev account keeps the name it was created with). */
  readonly name: string;
  readonly ou: OuKey;
  /** GitHub Environment trusted by this account's `mfp-ci-deploy` role. */
  readonly ciEnvironment: string;
  /** CDK bootstrap applied by the baseline StackSet (false where `cdk bootstrap` already ran by hand). */
  readonly bootstrapByStackSet: boolean;
}

export interface PermissionSetConfig {
  readonly description: string;
  readonly managedPolicies: readonly string[];
  /** ISO 8601 duration. */
  readonly sessionDuration: string;
  readonly inlinePolicy?: Record<string, unknown>;
}

export interface AssignmentConfig {
  readonly permissionSet: PermissionSetKey;
  readonly account: AccountKey;
}

export interface BudgetConfig {
  /** Name kept from the budget created by hand (DEC-013) so the import matches. */
  readonly name: string;
  readonly account: AccountKey;
  readonly monthlyUsd: number;
  readonly alertsPercentActual: readonly number[];
  readonly alertsPercentForecast: readonly number[];
}

export interface OrgConfig {
  readonly region: 'us-east-1';
  readonly organizationId: string;
  readonly rootId: string;
  readonly accounts: Readonly<Record<AccountKey, string>>;
  readonly github: { readonly owner: string; readonly repo: string; readonly ownerId: string; readonly repoId: string };
  readonly ous: Readonly<Record<OuKey, OuConfig>>;
  /** Live OU ids (MFP_AWS_OU_<KEY>), read by the stacks that attach policies or deploy StackSets. */
  readonly ouIds: Readonly<Record<OuKey, string>>;
  readonly members: Readonly<Record<MemberKey, MemberAccountConfig>>;
  /** Root e-mail of a member account. */
  readonly rootEmail: (account: MemberKey) => string;
  readonly identityCenter: {
    readonly instanceArn: string;
    /** The person who administers the platform (Identity Center user or group id). */
    readonly adminPrincipal: { readonly type: 'USER' | 'GROUP'; readonly id: string };
    readonly permissionSets: Readonly<Record<PermissionSetKey, PermissionSetConfig>>;
    readonly assignments: readonly AssignmentConfig[];
  };
  readonly guardrails: {
    readonly stage: GuardrailsStage;
    readonly allowedRegions: readonly string[];
    /** Where Amazon Bedrock may run a model called from an allowed region (DEC-1001, DEC-1004). */
    readonly modelRegions: readonly string[];
    readonly attachments: Readonly<Record<PolicyKey, readonly PolicyTarget[]>>;
  };
  readonly billing: {
    readonly alertEmail: string;
    readonly budgets: readonly BudgetConfig[];
    /** Cost Anomaly Detection: AWS default monitor and subscription, threshold in USD (RNF-CUSTOS-004). */
    readonly anomaly: { readonly monitorName: string; readonly subscriptionName: string; readonly thresholdUsd: number; readonly thresholdPercent: number };
  };
  readonly security: {
    /** Receives the security alarms (root sign-in, BreakGlass, high GuardDuty findings, organization changes). */
    readonly alertEmail: string;
    readonly trailName: string;
    readonly auditLogRetentionDays: number;
    /**
     * Copy of the operators' trail of each environment (RN-BKO-AUDIT-004). In `COMPLIANCE` nobody deletes a record before the
     * end, not even the root user of the account or AWS support; `GOVERNANCE` is for environments without real data.
     */
    readonly backofficeAudit: Readonly<Record<'dev' | 'prod', { readonly mode: 'COMPLIANCE' | 'GOVERNANCE'; readonly retentionDays: number }>>;
    /** GuardDuty protection plans beyond the foundational one: off by default for cost (RNF-CUSTOS-002). */
    readonly guardDutyExtraProtections: boolean;
  };
  readonly dns: {
    readonly apex: string;
    /** Sub-zones of the workload accounts delegated from the apex zone (public name servers of each zone). */
    readonly delegations: Readonly<Record<string, readonly string[]>>;
  };
}

const ACCOUNT = /^\d{12}$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const validateOrg = (config: OrgConfig): OrgConfig => {
  if (config.region !== 'us-east-1') throw new Error('Only us-east-1 is allowed (ADR-0002).');
  for (const [key, id] of Object.entries(config.accounts)) {
    if (!ACCOUNT.test(id)) throw new Error(`AWS account "${key}" missing: set MFP_AWS_ACCOUNT_${key.toUpperCase()}.`);
  }
  if (!/^o-[a-z0-9]{10,32}$/.test(config.organizationId)) throw new Error('Set MFP_AWS_ORG_ID.');
  if (!/^r-[a-z0-9]{4,32}$/.test(config.rootId)) throw new Error('Set MFP_AWS_ORG_ROOT_ID.');
  for (const [key, id] of Object.entries(config.ouIds)) {
    if (!/^ou-[0-9a-z]{4,32}-[a-z0-9]{8,32}$/.test(id)) throw new Error(`OU "${key}" missing: set MFP_AWS_OU_${key.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()}.`);
  }
  if (!/^arn:aws:sso:::instance\/ssoins-[a-f0-9]{16}$/.test(config.identityCenter.instanceArn)) {
    throw new Error('Set MFP_SSO_INSTANCE_ARN.');
  }
  if (!config.identityCenter.adminPrincipal.id) throw new Error('Set MFP_SSO_ADMIN_PRINCIPAL_ID.');
  for (const email of [config.billing.alertEmail, config.security.alertEmail]) {
    if (!EMAIL.test(email)) throw new Error('Set MFP_BILLING_ALERT_EMAIL and MFP_SECURITY_ALERT_EMAIL.');
  }
  const { prod: prodTrail } = config.security.backofficeAudit;
  if (prodTrail.mode !== 'COMPLIANCE' || prodTrail.retentionDays < 731) throw new Error('The trail of prod is immutable for 2 years (RN-BKO-AUDIT-004).');
  if (config.guardrails.attachments['deny-all'].some((t) => t !== 'suspended')) throw new Error('deny-all only goes to Suspended.');
  if (config.guardrails.allowedRegions.length !== 1 || config.guardrails.allowedRegions[0] !== 'us-east-1') {
    throw new Error('Opening another region needs an ADR (ADR-0002).');
  }
  if (config.guardrails.modelRegions.some((region) => !region.startsWith('us-') || region.startsWith('us-gov-'))) {
    throw new Error('Models only run in the United States (DEC-1001).');
  }
  const prodWrite = config.identityCenter.assignments.some(
    (a) => a.account === 'prod' && (a.permissionSet === 'PlatformAdmin' || a.permissionSet === 'Developer'),
  );
  if (prodWrite) throw new Error('prod has no write access day to day: only ReadOnly, SecurityAudit and BreakGlass (ADR-0001).');
  return config;
};
