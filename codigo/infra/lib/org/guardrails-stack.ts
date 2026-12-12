// `mfp-org-guardrails` (management account): SCPs, RCPs and the tag policy of ADR-0001 §2. Attachment follows
// `guardrails.stage` in envs/org.ts: `detached` (policies exist, nothing attached), `nonprod` (all of them on the NonProd
// OU, deny-all on Suspended) and `all` (each policy on its own targets). Moving to the next stage is the owner's call:
// a wrong SCP can lock everyone out of an account (contas-e-isolamento §2).
import { Stack, type StackProps } from 'aws-cdk-lib';
import * as organizations from 'aws-cdk-lib/aws-organizations';
import type { Construct } from 'constructs';
import type { OrgConfig, PolicyTarget } from '../../envs/_org-schema.ts';
import { guardrailPolicies } from './policies.ts';

export const policyTargets = (config: OrgConfig, key: keyof OrgConfig['guardrails']['attachments']): string[] => {
  const targets = config.guardrails.attachments[key];
  const id = (target: PolicyTarget) => (target === 'root' ? config.rootId : config.ouIds[target]);
  switch (config.guardrails.stage) {
    case 'detached':
      return [];
    case 'nonprod':
      return key === 'deny-all' ? targets.map(id) : [config.ouIds.nonProd];
    case 'all':
      return targets.map(id);
  }
};

export class GuardrailsStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    for (const policy of guardrailPolicies(config)) {
      new organizations.CfnPolicy(this, policy.key, {
        name: `mfp-${policy.key}`,
        type: policy.type,
        description: policy.description,
        content: policy.content,
        targetIds: policyTargets(config, policy.key),
      });
    }
  }
}
