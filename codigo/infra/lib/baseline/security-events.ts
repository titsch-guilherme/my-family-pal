// Security events that raise an alarm (contas-e-isolamento §3 and §8): root sign-in, BreakGlass use and changes to
// the organization's guardrails. Each account forwards them to the `mfp-security-alerts` bus in mfp-security, where
// they become an e-mail.

export const ALERT_BUS_NAME = 'mfp-security-alerts';

export const securityAlertPatterns: Record<string, Record<string, unknown>> = {
  'root-sign-in': {
    'detail-type': ['AWS Console Sign In via CloudTrail'],
    detail: { userIdentity: { type: ['Root'] } },
  },
  'root-session': {
    source: ['aws.sts'],
    'detail-type': ['AWS API Call via CloudTrail'],
    detail: { eventName: ['AssumeRoot'] },
  },
  'break-glass': {
    source: ['aws.sts'],
    'detail-type': ['AWS API Call via CloudTrail'],
    detail: { eventName: ['AssumeRoleWithSAML'], requestParameters: { roleArn: [{ wildcard: '*AWSReservedSSO_BreakGlass_*' }] } },
  },
};

/** Only in the management account: changes to SCPs/RCPs, accounts and Identity Center. */
export const managementAlertPatterns: Record<string, Record<string, unknown>> = {
  'organization-change': {
    source: ['aws.organizations'],
    'detail-type': ['AWS API Call via CloudTrail'],
    detail: {
      eventName: [
        'CreatePolicy', 'UpdatePolicy', 'DeletePolicy', 'AttachPolicy', 'DetachPolicy', 'DisablePolicyType',
        'RemoveAccountFromOrganization', 'MoveAccount', 'CloseAccount', 'DeregisterDelegatedAdministrator',
      ],
    },
  },
  'identity-center-change': {
    source: ['aws.sso'],
    'detail-type': ['AWS API Call via CloudTrail'],
    detail: { eventName: ['CreateAccountAssignment', 'DeleteAccountAssignment', 'PutInlinePolicyToPermissionSet', 'AttachManagedPolicyToPermissionSet'] },
  },
};
