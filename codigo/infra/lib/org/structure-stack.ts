// `mfp-org-structure` (management account): OUs and member accounts of ADR-0001. They were created by hand on
// 2026-12-12 and are adopted with `cdk import` (07-devops/infra-como-codigo §4.1); every resource is retained, so
// deleting the stack never removes an OU nor closes an account. Logical ids are fixed because the import mapping
// (`scripts/org-import-mapping.ts`) refers to them. Other stacks read the OU ids from MFP_AWS_OU_* instead of
// exports: an import operation cannot add outputs, and an export would tie the stacks together.
import { RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as organizations from 'aws-cdk-lib/aws-organizations';
import type { Construct } from 'constructs';
import type { MemberKey, OrgConfig, OuKey } from '../../envs/_org-schema.ts';
import { logicalId } from './ids.ts';

export class OrgStructureStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);

    const ous = {} as Record<OuKey, organizations.CfnOrganizationalUnit>;
    // Parents first: Workloads before NonProd and Prod.
    const order = (Object.keys(config.ous) as OuKey[]).sort((a, b) => Number(!!config.ous[a].parent) - Number(!!config.ous[b].parent));
    for (const key of order) {
      const ou = config.ous[key];
      const parentId = ou.parent ? ous[ou.parent].attrId : config.rootId;
      const resource = new organizations.CfnOrganizationalUnit(this, `Ou-${key}`, { name: ou.name, parentId });
      resource.overrideLogicalId(logicalId.ou(key));
      resource.applyRemovalPolicy(RemovalPolicy.RETAIN);
      ous[key] = resource;
    }

    for (const key of Object.keys(config.members) as MemberKey[]) {
      const member = config.members[key];
      const account = new organizations.CfnAccount(this, `Account-${key}`, {
        accountName: member.name,
        email: config.rootEmail(key),
        parentIds: [ous[member.ou].attrId],
      });
      account.overrideLogicalId(logicalId.account(key));
      account.applyRemovalPolicy(RemovalPolicy.RETAIN);
    }
  }
}
