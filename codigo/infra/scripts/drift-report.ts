// Weekly check of the deployed stacks (DEC-2463). Reads what `cdk drift` has just asked CloudFormation to compare, and fails
// only for what is really different. Read-only, with the credentials of the shell.
//
//   npx cdk drift -c env=dev && node scripts/drift-report.ts --env dev
import { execFile } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { parseArgs, promisify } from 'node:util';
import { realDrift, uncheckedTypes, type ResourceDrift } from './drift.ts';

/** `cdk drift` runs right before: an older comparison means it skipped the stack. */
const MAX_AGE_MS = 60 * 60 * 1_000;

const { env } = parseArgs({ options: { env: { type: 'string' } } }).values;
if (env !== 'dev' && env !== 'prod') {
  console.error('usage: drift-report.ts --env <dev|prod>');
  process.exit(2);
}

const run = promisify(execFile);
const cloudformation = async <T>(...args: string[]): Promise<T> =>
  JSON.parse((await run('aws', ['cloudformation', ...args, '--output', 'json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })).stdout) as T;

/** The CLI does not page this one by itself. */
const driftsOf = async (stack: string): Promise<ResourceDrift[]> => {
  const found: ResourceDrift[] = [];
  let next: string | undefined;
  do {
    const page: { StackResourceDrifts: ResourceDrift[]; NextToken?: string } = await cloudformation(
      'describe-stack-resource-drifts', '--stack-name', stack, '--max-results', '100', ...(next ? ['--next-token', next] : []),
    );
    found.push(...page.StackResourceDrifts);
    next = page.NextToken;
  } while (next);
  return found;
};

interface StackSummary {
  readonly StackName: string;
  readonly DriftInformation?: { readonly LastCheckTimestamp?: string | number };
}
const { Stacks: all } = await cloudformation<{ Stacks: StackSummary[] }>('describe-stacks');
const stacks = all.filter(({ StackName }) => StackName.startsWith(`mfp-${env}-`)).toSorted((a, b) => a.StackName.localeCompare(b.StackName));
if (stacks.length === 0) throw new Error(`No stack of ${env} in this account.`);

const lines: string[] = [];
const unchecked = new Map<string, number>();
let wrong = 0;
for (const { StackName: stack, DriftInformation } of stacks) {
  const at = DriftInformation?.LastCheckTimestamp;
  // The CLI prints ISO 8601, or epoch seconds when `cli_timestamp_format` is `none`.
  const age = at === undefined ? Infinity : Date.now() - new Date(typeof at === 'number' ? at * 1_000 : at).getTime();
  if (age > MAX_AGE_MS) {
    wrong += 1;
    lines.push(`- ${stack}: not compared now`);
    continue;
  }
  const [drifts, { StackResourceSummaries: resources }] = await Promise.all([
    driftsOf(stack),
    cloudformation<{ StackResourceSummaries: { LogicalResourceId: string; ResourceType: string }[] }>('list-stack-resources', '--stack-name', stack),
  ]);
  for (const { id, type, what } of realDrift(drifts)) {
    wrong += 1;
    lines.push(`- ${stack}: ${type} \`${id}\` (${what.join(', ') || 'no property given'})`);
  }
  for (const [type, count] of uncheckedTypes(resources, drifts)) unchecked.set(type, (unchecked.get(type) ?? 0) + count);
}

const total = [...unchecked.values()].reduce((sum, count) => sum + count, 0);
const report = [
  `### Drift of ${env}`,
  '',
  wrong === 0 ? `The ${stacks.length} stacks are as the templates say, in what CloudFormation compares.` : `${wrong} different from the templates (values in the CloudFormation console):`,
  ...(wrong === 0 ? [] : ['', ...lines]),
  '',
  `Not compared: ${total} resources that CloudFormation does not check, or that this role may not read.`,
  '',
  ...[...unchecked].toSorted(([, x], [, y]) => y - x).map(([type, count]) => `- ${type}: ${count}`),
  '',
].join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
if (wrong > 0) process.exitCode = 1;
