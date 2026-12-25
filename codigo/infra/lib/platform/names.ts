// Names shared by the `org` app (organization trail in the management account) and the `platform` app (log archive in
// mfp-security). Physical names are fixed here because the two apps deploy to different accounts.

export const auditBucketName = (securityAccount: string): string => `mfp-security-audit-logs-${securityAccount}`;
export const auditKeyAlias = 'alias/mfp-security-audit';

/** Load artifacts too big for git (ADR-0074 item 2): in mfp-shared, read by the environments. */
export const loadBucketName = (sharedAccount: string): string => `mfp-shared-load-artifacts-${sharedAccount}`;
