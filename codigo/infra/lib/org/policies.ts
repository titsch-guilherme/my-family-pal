// Guardrails of ADR-0001 as policy documents (contas-e-isolamento §2). SCPs limit what the identities of the accounts
// can do; RCPs limit who can reach the resources of the accounts. Pure functions, so tests can read them.
import type { OrgConfig, PolicyKey } from '../../envs/_org-schema.ts';

export type PolicyType = 'SERVICE_CONTROL_POLICY' | 'RESOURCE_CONTROL_POLICY' | 'TAG_POLICY';

export interface GuardrailPolicy {
  readonly key: PolicyKey;
  readonly type: PolicyType;
  readonly description: string;
  readonly content: Record<string, unknown>;
}

/** Roles allowed to change what the guardrails protect: StackSet and CDK executions. */
const AUTOMATION_ROLES = ['arn:aws:iam::*:role/stacksets-exec-*', 'arn:aws:iam::*:role/cdk-hnb659fds-cfn-exec-role-*'];
/** Baseline helpers deployed by the StackSet (e.g. the account-level S3 Block Public Access). */
const BASELINE_ROLES = ['arn:aws:iam::*:role/mfp-org-*'];
const BREAK_GLASS = 'arn:aws:iam::*:role/aws-reserved/sso.amazonaws.com/*AWSReservedSSO_BreakGlass_*';

/** Global services kept out of the region deny (they answer from us-east-1 or are global). */
export const GLOBAL_ACTIONS = [
  'a4b:*', 'access-analyzer:*', 'account:*', 'acm:*', 'aws-marketplace:*', 'aws-portal:*', 'billing:*', 'budgets:*',
  'ce:*', 'chime:*', 'cloudfront:*', 'config:*', 'consolidatedbilling:*', 'cur:*', 'directconnect:*', 'ec2:DescribeRegions',
  'ec2:DescribeTransitGateways', 'ec2:DescribeVpnGateways', 'fms:*', 'freetier:*', 'globalaccelerator:*', 'health:*',
  'iam:*', 'importexport:*', 'invoicing:*', 'kms:*', 'license-manager:*', 'mobileanalytics:*', 'networkmanager:*',
  'notifications:*', 'notifications-contacts:*', 'organizations:*', 'payments:*', 'pricing:*', 'route53:*',
  'route53domains:*', 'route53-recovery-cluster:*', 'route53-recovery-control-config:*', 'route53-recovery-readiness:*',
  's3:CreateMultiRegionAccessPoint', 's3:GetAccountPublic*', 's3:ListAllMyBuckets', 's3:ListMultiRegionAccessPoints',
  's3:PutAccountPublic*', 'savingsplans:*', 'shield:*', 'sso:*', 'sso-directory:*', 'sts:*', 'support:*',
  'supportapp:*', 'supportplans:*', 'sustainability:*', 'tag:GetResources', 'tax:*', 'trustedadvisor:*',
  'user-subscriptions:*', 'waf:*', 'wafv2:*', 'waf-regional:*', 'wellarchitected:*',
];

/**
 * Text filter of Amazon Bedrock Guardrails. Its cross-Region profile also spreads the requests, and its requests do not
 * carry the profile the way the ones of a model do.
 */
const TEXT_FILTER = 'bedrock:ApplyGuardrail';

const statement = (sid: string, body: Record<string, unknown>) => ({ Sid: sid, Effect: 'Deny', ...body });
const doc = (...statements: Record<string, unknown>[]) => ({ Version: '2012-10-17', Statement: statements });

export const guardrailPolicies = (config: OrgConfig): GuardrailPolicy[] => [
  {
    key: 'deny-leave-organization',
    type: 'SERVICE_CONTROL_POLICY',
    description: 'No account leaves the organization.',
    content: doc(statement('DenyLeaveOrganization', { Action: 'organizations:LeaveOrganization', Resource: '*' })),
  },
  {
    key: 'protect-audit-trail',
    type: 'SERVICE_CONTROL_POLICY',
    description: 'CloudTrail, GuardDuty, Security Hub, Config and Access Analyzer stay on.',
    content: doc(
      statement('ProtectAudit', {
        Action: [
          'cloudtrail:StopLogging', 'cloudtrail:DeleteTrail', 'cloudtrail:UpdateTrail', 'cloudtrail:PutEventSelectors',
          'guardduty:DeleteDetector', 'guardduty:DisassociateFromAdministratorAccount', 'guardduty:DisassociateFromMasterAccount',
          'guardduty:DeleteMembers', 'guardduty:StopMonitoringMembers', 'guardduty:UpdateDetector',
          'securityhub:DisableSecurityHub', 'securityhub:DisassociateFromAdministratorAccount', 'securityhub:DeleteMembers',
          'config:StopConfigurationRecorder', 'config:DeleteConfigurationRecorder', 'config:DeleteDeliveryChannel',
          'access-analyzer:DeleteAnalyzer',
        ],
        Resource: '*',
        Condition: { ArnNotLike: { 'aws:PrincipalArn': AUTOMATION_ROLES } },
      }),
    ),
  },
  {
    key: 'region-allowlist',
    type: 'SERVICE_CONTROL_POLICY',
    description: `Only ${config.guardrails.allowedRegions.join(', ')} (ADR-0002); global services and calls to a model through a US profile are exempt.`,
    content: doc(
      // The key of the profile only exists in the check of each destination region of a call made in an allowed one, so
      // nobody starts a call in another region (DEC-1004).
      statement('DenyOtherRegions', {
        NotAction: [...GLOBAL_ACTIONS, TEXT_FILTER],
        Resource: '*',
        Condition: {
          StringNotEquals: { 'aws:RequestedRegion': [...config.guardrails.allowedRegions] },
          ArnNotLike: { 'bedrock:InferenceProfileArn': config.guardrails.allowedRegions.map((region) => `arn:aws:bedrock:${region}:*:inference-profile/us.*`) },
        },
      }),
      statement('DenyModelsElsewhere', {
        Action: ['bedrock:InvokeModel*', TEXT_FILTER],
        Resource: '*',
        Condition: { StringNotEquals: { 'aws:RequestedRegion': [...config.guardrails.modelRegions] } },
      }),
    ),
  },
  {
    key: 'deny-iam-users-and-keys',
    type: 'SERVICE_CONTROL_POLICY',
    description: 'People sign in through Identity Center and CI through OIDC: no IAM users or access keys.',
    content: doc(
      statement('DenyIamUsersAndKeys', {
        Action: ['iam:CreateUser', 'iam:CreateAccessKey', 'iam:CreateLoginProfile', 'iam:UpdateLoginProfile'],
        Resource: '*',
      }),
    ),
  },
  {
    key: 'deny-root-user',
    type: 'SERVICE_CONTROL_POLICY',
    description: 'Member-account root is not used; privileged root tasks go through centralized root access.',
    content: doc(
      statement('DenyRootUser', {
        Action: '*',
        Resource: '*',
        Condition: {
          ArnLike: { 'aws:PrincipalArn': 'arn:aws:iam::*:root' },
          // Sessions opened by sts:AssumeRoot from the management account keep working (centralized root access).
          BoolIfExists: { 'aws:AssumedRoot': 'false' },
        },
      }),
    ),
  },
  {
    key: 'protect-baseline-roles',
    type: 'SERVICE_CONTROL_POLICY',
    description: 'Only the baseline StackSet changes the CI roles, the GitHub OIDC provider and the CDK bootstrap roles.',
    content: doc(
      statement('ProtectBaselineRoles', {
        Action: [
          'iam:AttachRolePolicy', 'iam:DeleteRole', 'iam:DeleteRolePermissionsBoundary', 'iam:DeleteRolePolicy',
          'iam:DetachRolePolicy', 'iam:PutRolePermissionsBoundary', 'iam:PutRolePolicy', 'iam:UpdateAssumeRolePolicy',
          'iam:UpdateRole', 'iam:UpdateRoleDescription', 'iam:TagRole', 'iam:UntagRole',
        ],
        Resource: ['arn:aws:iam::*:role/mfp-ci-*', 'arn:aws:iam::*:role/mfp-org-*'],
        Condition: { ArnNotLike: { 'aws:PrincipalArn': AUTOMATION_ROLES } },
      }),
      statement('ProtectGithubOidcProvider', {
        Action: [
          'iam:DeleteOpenIDConnectProvider', 'iam:UpdateOpenIDConnectProviderThumbprint',
          'iam:AddClientIDToOpenIDConnectProvider', 'iam:RemoveClientIDFromOpenIDConnectProvider',
        ],
        Resource: 'arn:aws:iam::*:oidc-provider/token.actions.githubusercontent.com',
        Condition: { ArnNotLike: { 'aws:PrincipalArn': AUTOMATION_ROLES } },
      }),
    ),
  },
  {
    key: 'deny-public-s3',
    type: 'SERVICE_CONTROL_POLICY',
    description: 'S3 Block Public Access of the account stays on.',
    content: doc(
      statement('KeepAccountPublicAccessBlock', {
        Action: ['s3:PutAccountPublicAccessBlock', 's3:DeleteAccountPublicAccessBlock'],
        Resource: '*',
        Condition: { ArnNotLike: { 'aws:PrincipalArn': [...AUTOMATION_ROLES, ...BASELINE_ROLES] } },
      }),
    ),
  },
  {
    key: 'protect-kms-keys',
    type: 'SERVICE_CONTROL_POLICY',
    description: 'Production keys are not disabled nor scheduled for deletion except by BreakGlass.',
    content: doc(
      statement('ProtectKmsKeys', {
        Action: ['kms:ScheduleKeyDeletion', 'kms:DisableKey'],
        Resource: '*',
        Condition: { ArnNotLike: { 'aws:PrincipalArn': BREAK_GLASS } },
      }),
    ),
  },
  {
    key: 'deny-all',
    type: 'SERVICE_CONTROL_POLICY',
    description: 'Accounts being closed do nothing.',
    content: doc(statement('DenyAll', { Action: '*', Resource: '*' })),
  },
  {
    key: 'org-only-access',
    type: 'RESOURCE_CONTROL_POLICY',
    description: 'Only principals of the organization (or AWS services acting for it) reach S3, KMS, SQS, Secrets Manager and STS.',
    content: doc(
      statement('EnforceOrgIdentities', {
        Principal: '*',
        Action: ['s3:*', 'kms:*', 'sqs:*', 'secretsmanager:*', 'sts:AssumeRole', 'sts:SetContext'],
        Resource: '*',
        Condition: {
          StringNotEqualsIfExists: { 'aws:PrincipalOrgID': config.organizationId },
          BoolIfExists: { 'aws:PrincipalIsAWSService': 'false' },
        },
      }),
      statement('EnforceOrgServiceCalls', {
        Principal: '*',
        Action: ['s3:*', 'kms:*', 'sqs:*', 'secretsmanager:*'],
        Resource: '*',
        Condition: {
          StringNotEqualsIfExists: { 'aws:SourceOrgID': config.organizationId },
          Null: { 'aws:SourceAccount': 'false' },
          Bool: { 'aws:PrincipalIsAWSService': 'true' },
        },
      }),
    ),
  },
  {
    key: 'enforce-tls',
    type: 'RESOURCE_CONTROL_POLICY',
    description: 'Requests without TLS are refused.',
    content: doc(
      statement('EnforceSecureTransport', {
        Principal: '*',
        Action: ['s3:*', 'sqs:*', 'kms:*', 'secretsmanager:*', 'sts:*'],
        Resource: '*',
        Condition: { BoolIfExists: { 'aws:SecureTransport': 'false' } },
      }),
    ),
  },
  {
    key: 'required-tags',
    type: 'TAG_POLICY',
    description: 'Mandatory tag keys and the allowed environment values (07-devops/infra-como-codigo §6).',
    content: {
      tags: {
        project: { tag_key: { '@@assign': 'project' } },
        env: {
          tag_key: { '@@assign': 'env' },
          tag_value: { '@@assign': ['prod', 'dev', 'test', 'performance-test', 'shared', 'security', 'management'] },
        },
        component: { tag_key: { '@@assign': 'component' } },
        layer: { tag_key: { '@@assign': 'layer' } },
        'data-classification': {
          tag_key: { '@@assign': 'data-classification' },
          tag_value: { '@@assign': ['public', 'internal', 'personal', 'sensitive-health'] },
        },
        'managed-by': { tag_key: { '@@assign': 'managed-by' } },
        repo: { tag_key: { '@@assign': 'repo' } },
      },
    },
  },
];
