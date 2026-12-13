// `mfp-org-identity` (management account): IAM Identity Center permission sets and the assignments of the platform
// administrator (contas-e-isolamento §3). ReadOnly, PlatformAdmin, SecurityAudit and Billing and their assignments exist
// since 2026-12-12 and are imported; Developer, BreakGlass and the new assignments are created by the first deploy.
// Temporary elevation in prod (PlatformAdmin for 1 h with approval) is operational and not modelled here yet.
import { RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as sso from 'aws-cdk-lib/aws-sso';
import type { Construct } from 'constructs';
import type { OrgConfig, PermissionSetKey } from '../../envs/_org-schema.ts';
import { logicalId } from './ids.ts';

export class IdentityCenterStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    const { instanceArn, adminPrincipal } = config.identityCenter;

    const sets = {} as Record<PermissionSetKey, sso.CfnPermissionSet>;
    for (const [key, set] of Object.entries(config.identityCenter.permissionSets) as [PermissionSetKey, (typeof config.identityCenter.permissionSets)[PermissionSetKey]][]) {
      const resource = new sso.CfnPermissionSet(this, `PermissionSet-${key}`, {
        instanceArn,
        name: key,
        description: set.description,
        managedPolicies: [...set.managedPolicies],
        sessionDuration: set.sessionDuration,
        ...(set.inlinePolicy ? { inlinePolicy: set.inlinePolicy } : {}),
      });
      resource.overrideLogicalId(logicalId.permissionSet(key));
      resource.applyRemovalPolicy(RemovalPolicy.RETAIN);
      sets[key] = resource;
    }

    for (const assignment of config.identityCenter.assignments) {
      const resource = new sso.CfnAssignment(this, `Assignment-${assignment.permissionSet}-${assignment.account}`, {
        instanceArn,
        permissionSetArn: sets[assignment.permissionSet].attrPermissionSetArn,
        principalType: adminPrincipal.type,
        principalId: adminPrincipal.id,
        targetType: 'AWS_ACCOUNT',
        targetId: config.accounts[assignment.account],
      });
      resource.overrideLogicalId(logicalId.assignment(assignment.permissionSet, assignment.account));
      // Removing an assignment from the config removes the access; the permission sets themselves are retained.
      resource.applyRemovalPolicy(RemovalPolicy.DESTROY);
    }
  }
}
