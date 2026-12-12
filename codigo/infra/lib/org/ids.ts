// Fixed CloudFormation logical ids of the resources adopted with `cdk import`. The import mapping is built from them,
// so renaming one here means the next deploy replaces the live resource: keep them stable.
import type { AccountKey, MemberKey, OuKey, PermissionSetKey } from '../../envs/_org-schema.ts';

const pascal = (value: string) => value.replace(/(^|[-_])([a-z])/g, (_, __, c: string) => c.toUpperCase());

export const logicalId = {
  ou: (key: OuKey) => `Ou${pascal(key)}`,
  account: (key: MemberKey) => `Account${pascal(key)}`,
  permissionSet: (key: PermissionSetKey) => `PermissionSet${key}`,
  assignment: (set: PermissionSetKey, account: AccountKey) => `Assignment${set}${pascal(account)}`,
  budget: (account: AccountKey) => `Budget${pascal(account)}`,
  anomalyMonitor: 'AnomalyMonitorDefault',
  anomalySubscription: 'AnomalySubscriptionDefault',
};
