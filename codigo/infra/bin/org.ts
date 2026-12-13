// CDK app of the organization (management account, ADR-0001): `cdk -a "node bin/org.ts" <command>`.
// Deployed only by hand with SSO credentials or by `deploy-platform.yml` with approval in the GitHub Environment `org`
// (07-devops/ci-cd §3.5). The first run adopts what exists with `cdk import` (07-devops/infra-como-codigo §4.1).
import { App, AspectPriority, Aspects, Tags, Validations } from 'aws-cdk-lib';
import { AwsSolutionsChecks } from 'cdk-nag';
import { RequiredTags } from '../aspects/required-tags.ts';
import { validateOrg } from '../envs/_org-schema.ts';
import { org } from '../envs/org.ts';
import { BaselineStackSetsStack } from '../lib/org/baseline-stacksets-stack.ts';
import { BillingStack } from '../lib/org/billing-stack.ts';
import { GuardrailsStack } from '../lib/org/guardrails-stack.ts';
import { IdentityCenterStack } from '../lib/org/identity-center-stack.ts';
import { ManagementStack } from '../lib/org/management-stack.ts';
import { OrgServicesStack } from '../lib/org/services-stack.ts';
import { OrgStructureStack } from '../lib/org/structure-stack.ts';

const config = validateOrg(org);
const app = new App();
const env = { account: config.accounts.management, region: config.region };

new OrgStructureStack(app, 'mfp-org-structure', config, { env, description: 'OUs and member accounts (ADR-0001)' });
new IdentityCenterStack(app, 'mfp-org-identity', config, { env, description: 'Identity Center permission sets and assignments' });
new BillingStack(app, 'mfp-org-billing', config, { env, description: 'Budgets and Cost Anomaly Detection' });
const services = new OrgServicesStack(app, 'mfp-org-services', config, { env, description: 'Organization policy types, trusted access and delegated administrators' });
const guardrails = new GuardrailsStack(app, 'mfp-org-guardrails', config, { env, description: 'SCPs, RCPs and tag policy (ADR-0001 §2)' });
guardrails.addStackDependency(services);
const baseline = new BaselineStackSetsStack(app, 'mfp-org-baseline', config, { env, description: 'Baseline StackSets of the member accounts' });
baseline.addStackDependency(services);
new ManagementStack(app, 'mfp-org-management', config, { env, description: 'CI access, organization trail and alarms of the management account' });

Tags.of(app).add('project', 'myfamilypal');
Tags.of(app).add('env', 'management');
Tags.of(app).add('component', 'platform');
Tags.of(app).add('layer', 'organization');
Tags.of(app).add('data-classification', 'internal');
Tags.of(app).add('managed-by', 'cdk');
Tags.of(app).add('repo', 'myfamilypal');
Aspects.of(app).add(new RequiredTags(), { priority: AspectPriority.READONLY });
Validations.of(app).addPlugins(new AwsSolutionsChecks(app));
for (const stack of [services, baseline]) {
  Validations.of(stack).acknowledge(
    { id: 'AwsSolutions-IAM4', reason: 'AwsCustomResource functions use AWSLambdaBasicExecutionRole.' },
    { id: 'AwsSolutions-IAM5', reason: 'Organizations, IAM root management and StackSets calls have no resource-level permissions.' },
    { id: 'AwsSolutions-L1', reason: 'The AwsCustomResource runtime is chosen by aws-cdk-lib.' },
  );
}
