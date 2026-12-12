// Builds the `cdk import --resource-mapping` files that adopt the organization created by hand (DEC-012/DEC-013)
// into the `org` app (07-devops/infra-como-codigo §4.1). Read-only: it only calls List/Describe APIs.
//
//   node scripts/org-import-mapping.ts --profile <management admin profile> --out <directory outside the repo>
//   node scripts/org-import-mapping.ts --profile <...> --env      # prints the .env lines it can discover
//
// The mapping files carry account and organization ids: write them outside the repository (public). Resources that
// do not exist yet (e.g. the BreakGlass permission set) are left out of the mapping and created by the `cdk deploy`
// that follows the import.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import type { AccountKey, MemberKey, OuKey, PermissionSetKey } from '../envs/_org-schema.ts';
import { loadDotEnv } from '../envs/_vars.ts';
import { logicalId } from '../lib/org/ids.ts';

const { values: args } = parseArgs({
  options: { profile: { type: 'string' }, out: { type: 'string' }, env: { type: 'boolean', default: false } },
});
if (!args.profile) throw new Error('Pass --profile <profile with organizations, sso-admin, budgets and ce read access in the management account>.');

const aws = <T>(...command: string[]): T =>
  JSON.parse(execFileSync('aws', [...command, '--profile', args.profile!, '--region', 'us-east-1', '--output', 'json'], { encoding: 'utf8' })) as T;

interface Ou { Id: string; Name: string }
const root = aws<{ Roots: { Id: string }[] }>('organizations', 'list-roots').Roots[0]!.Id;
const childOus = (parent: string) => aws<{ OrganizationalUnits: Ou[] }>('organizations', 'list-organizational-units-for-parent', '--parent-id', parent).OrganizationalUnits;
const instance = aws<{ Instances: { InstanceArn: string; IdentityStoreId: string }[] }>('sso-admin', 'list-instances').Instances[0]!;
const organization = aws<{ Organization: { Id: string } }>('organizations', 'describe-organization').Organization.Id;

const topLevel = childOus(root);
const workloads = topLevel.find((ou) => ou.Name === 'Workloads');
const nested = workloads ? childOus(workloads.Id) : [];
const findOu = (name: string, list: Ou[]) => list.find((ou) => ou.Name === name)?.Id;
const ous: Partial<Record<OuKey, string>> = {
  security: findOu('Security', topLevel),
  infrastructure: findOu('Infrastructure', topLevel),
  workloads: workloads?.Id,
  nonProd: findOu('NonProd', nested),
  prod: findOu('Prod', nested),
  suspended: findOu('Suspended', topLevel),
};

if (args.env) {
  const envName = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase();
  console.log(`MFP_AWS_ORG_ID=${organization}`);
  console.log(`MFP_AWS_ORG_ROOT_ID=${root}`);
  for (const [key, id] of Object.entries(ous)) console.log(`MFP_AWS_OU_${envName(key)}=${id ?? ''}`);
  console.log(`MFP_SSO_INSTANCE_ARN=${instance.InstanceArn}`);
  console.log(`# Identity store ${instance.IdentityStoreId}: the admin user id comes from`);
  console.log(`#   aws identitystore list-users --identity-store-id ${instance.IdentityStoreId} --profile ${args.profile}`);
  process.exit(0);
}
if (!args.out) throw new Error('Pass --out <directory outside the repository>.');

// The config is read only now: it needs the .env values the --env mode helps to fill.
loadDotEnv();
const { org } = await import('../envs/org.ts');
const missing: string[] = [];
const take = <T>(label: string, value: T | undefined): T | undefined => {
  if (value === undefined) missing.push(label);
  return value;
};

// mfp-org-structure
const structure: Record<string, Record<string, string>> = {};
for (const key of Object.keys(org.ous) as OuKey[]) {
  const id = take(`OU ${key}`, ous[key]);
  if (id) structure[logicalId.ou(key)] = { Id: id };
}
const liveAccounts = new Set(aws<{ Accounts: { Id: string }[] }>('organizations', 'list-accounts').Accounts.map((a) => a.Id));
for (const key of Object.keys(org.members) as MemberKey[]) {
  const id = org.accounts[key];
  if (take(`account ${key}`, liveAccounts.has(id) ? id : undefined)) structure[logicalId.account(key)] = { AccountId: id };
}

// mfp-org-identity
const identity: Record<string, Record<string, string>> = {};
const setArns: Partial<Record<PermissionSetKey, string>> = {};
for (const arn of aws<{ PermissionSets: string[] }>('sso-admin', 'list-permission-sets', '--instance-arn', instance.InstanceArn).PermissionSets) {
  const name = aws<{ PermissionSet: { Name: string } }>('sso-admin', 'describe-permission-set', '--instance-arn', instance.InstanceArn, '--permission-set-arn', arn).PermissionSet.Name;
  if (name in org.identityCenter.permissionSets) setArns[name as PermissionSetKey] = arn;
}
for (const key of Object.keys(org.identityCenter.permissionSets) as PermissionSetKey[]) {
  const arn = take(`permission set ${key} (created by the deploy)`, setArns[key]);
  if (arn) identity[logicalId.permissionSet(key)] = { InstanceArn: instance.InstanceArn, PermissionSetArn: arn };
}
for (const { permissionSet, account } of org.identityCenter.assignments) {
  const arn = setArns[permissionSet];
  const accountId = org.accounts[account as AccountKey];
  const live = arn
    ? aws<{ AccountAssignments: { PrincipalId: string; PrincipalType: string }[] }>(
        'sso-admin', 'list-account-assignments', '--instance-arn', instance.InstanceArn, '--account-id', accountId, '--permission-set-arn', arn,
      ).AccountAssignments.find((a) => a.PrincipalId === org.identityCenter.adminPrincipal.id && a.PrincipalType === org.identityCenter.adminPrincipal.type)
    : undefined;
  if (take(`assignment ${permissionSet} → ${account} (created by the deploy)`, live) && arn) {
    identity[logicalId.assignment(permissionSet, account)] = {
      InstanceArn: instance.InstanceArn,
      TargetId: accountId,
      TargetType: 'AWS_ACCOUNT',
      PermissionSetArn: arn,
      PrincipalType: org.identityCenter.adminPrincipal.type,
      PrincipalId: org.identityCenter.adminPrincipal.id,
    };
  }
}

// mfp-org-billing
const billing: Record<string, Record<string, string>> = {};
const liveBudgets = new Set(
  aws<{ Budgets?: { BudgetName: string }[] }>('budgets', 'describe-budgets', '--account-id', org.accounts.management).Budgets?.map((b) => b.BudgetName),
);
for (const budget of org.billing.budgets) {
  if (take(`budget ${budget.name}`, liveBudgets.has(budget.name) ? budget.name : undefined)) billing[logicalId.budget(budget.account)] = { Id: budget.name };
}
const monitor = aws<{ AnomalyMonitors: { MonitorArn: string; MonitorName: string }[] }>('ce', 'get-anomaly-monitors').AnomalyMonitors.find(
  (m) => m.MonitorName === org.billing.anomaly.monitorName,
);
if (take('anomaly monitor', monitor)) billing[logicalId.anomalyMonitor] = { MonitorArn: monitor!.MonitorArn };
const subscription = aws<{ AnomalySubscriptions: { SubscriptionArn: string; SubscriptionName: string }[] }>('ce', 'get-anomaly-subscriptions').AnomalySubscriptions.find(
  (s) => s.SubscriptionName === org.billing.anomaly.subscriptionName,
);
if (take('anomaly subscription', subscription)) billing[logicalId.anomalySubscription] = { SubscriptionArn: subscription!.SubscriptionArn };

const out = resolve(args.out);
if (out.startsWith(resolve(import.meta.dirname, '..', '..', '..'))) throw new Error('Write the mapping outside the repository: it has account ids.');
mkdirSync(out, { recursive: true });
for (const [stack, mapping] of Object.entries({ 'mfp-org-structure': structure, 'mfp-org-identity': identity, 'mfp-org-billing': billing })) {
  const file = join(out, `${stack}.json`);
  writeFileSync(file, `${JSON.stringify(mapping, null, 2)}\n`);
  console.log(`npx cdk import -a "node bin/org.ts" ${stack} --resource-mapping ${file} --profile ${args.profile}`);
}
if (missing.length > 0) console.log(`\nNot found (left out of the import, created or fixed by the next deploy):\n- ${missing.join('\n- ')}`);
