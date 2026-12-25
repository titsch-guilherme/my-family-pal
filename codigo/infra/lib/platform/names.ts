// Names shared by the `org` app (organization trail in the management account) and the `platform` app (log archive in
// mfp-security), and by the environments that copy their trail to it. Physical names are fixed here because the apps deploy
// to different accounts.

export const auditBucketName = (securityAccount: string): string => `mfp-security-audit-logs-${securityAccount}`;
/** Copy of the operators' trail of an environment (RN-BKO-AUDIT-004), and the one role that writes in it. */
export const backofficeAuditBucketName = (env: string, securityAccount: string): string => `mfp-security-backoffice-audit-${env}-${securityAccount}`;
export const backofficeAuditRoleName = (env: string): string => `mfp-${env}-backoffice-audit-archiver`;
export const auditKeyAlias = 'alias/mfp-security-audit';

/** Load artifacts too big for git (ADR-0074 item 2): in mfp-shared, read by the environments. */
export const loadBucketName = (sharedAccount: string): string => `mfp-shared-load-artifacts-${sharedAccount}`;
