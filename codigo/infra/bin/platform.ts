// CDK app of the support accounts (ADR-0001): `cdk -a "node bin/platform.ts" <command>`.
// `mfp-security-audit` in mfp-security and `mfp-shared-dns` in mfp-shared; deployed by `deploy-platform.yml` with
// approval in the GitHub Environment `platform`, through the `mfp-ci-deploy` role of each account (baseline StackSet).
import { App, AspectPriority, Aspects, Tags, Validations } from 'aws-cdk-lib';
import { AwsSolutionsChecks } from 'cdk-nag';
import { RequiredTags } from '../aspects/required-tags.ts';
import { validateOrg } from '../envs/_org-schema.ts';
import { org } from '../envs/org.ts';
import { SecurityAuditStack } from '../lib/platform/security-audit-stack.ts';
import { SharedDnsStack } from '../lib/platform/shared-dns-stack.ts';

const config = validateOrg(org);
const app = new App();

const security = new SecurityAuditStack(app, 'mfp-security-audit', config, {
  env: { account: config.accounts.security, region: config.region },
  description: 'Log archive, GuardDuty and Access Analyzer of the organization, security alarms',
});
Tags.of(security).add('env', 'security');
Tags.of(security).add('layer', 'security');
Tags.of(security).add('data-classification', 'internal');

const dns = new SharedDnsStack(app, 'mfp-shared-dns', config, {
  env: { account: config.accounts.shared, region: config.region },
  description: 'Apex zone and delegations of the environment sub-zones',
});
Tags.of(dns).add('env', 'shared');
Tags.of(dns).add('layer', 'edge');
Tags.of(dns).add('data-classification', 'public');

Tags.of(app).add('project', 'myfamilypal');
Tags.of(app).add('component', 'platform');
Tags.of(app).add('managed-by', 'cdk');
Tags.of(app).add('repo', 'myfamilypal');
Aspects.of(app).add(new RequiredTags(), { priority: AspectPriority.READONLY });
Validations.of(app).addPlugins(new AwsSolutionsChecks(app));
