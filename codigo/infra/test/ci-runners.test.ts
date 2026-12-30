// GitHub Actions runners in EC2 (DEC-1652): when a machine starts, how many, and what it can reach. The jobs run the code
// of pull requests of a public repository, so the limits of the network and of the permissions are part of the contract.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it, onTestFinished } from 'vitest';
import { validate, type EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { CiRunnersStack } from '../lib/ci-runners-stack.ts';
import { allowed, missing, placements, stuck, unused, userData, wantedJobs, watched } from '../lib/functions/ci-runners/fleet.mjs';

const now = Date.parse('2026-12-24T12:00:00Z');
const machine = (minutes: number) => ({ InstanceId: `i-${minutes}`, LaunchTime: new Date(now - minutes * 60_000) });
const repository = 'owner/repo';

describe('how many machines start', () => {
  it('one per waiting job, never above the limit', () => {
    expect(missing({ queued: 0, instances: [], max: 2, now })).toBe(0);
    expect(missing({ queued: 1, instances: [], max: 2, now })).toBe(1);
    expect(missing({ queued: 9, instances: [], max: 2, now })).toBe(2);
    expect(missing({ queued: 9, instances: [machine(10)], max: 2, now })).toBe(1);
    expect(missing({ queued: 9, instances: [machine(10), machine(20)], max: 2, now })).toBe(0);
  });

  it('does not start a second machine for a job that a booting one will take', () => {
    expect(missing({ queued: 1, instances: [machine(1)], max: 2, now })).toBe(0);
    expect(missing({ queued: 2, instances: [machine(1)], max: 2, now })).toBe(1);
  });

  it('counts only queued jobs with the label, and none of a fork', () => {
    const jobs = [
      { status: 'queued', labels: ['mfp-ci'] },
      { status: 'in_progress', labels: ['mfp-ci'] },
      { status: 'queued', labels: ['ubuntu-latest'] },
    ];
    const options = { repository, label: 'mfp-ci' };
    expect(wantedJobs({ head_repository: { full_name: repository } }, jobs, options)).toHaveLength(1);
    expect(wantedJobs({ head_repository: { full_name: 'someone/repo' } }, jobs, options)).toHaveLength(0);
    expect(wantedJobs({ head_repository: null }, jobs, options)).toHaveLength(0);
  });

  it('looks only at the listed workflows of this repository', () => {
    const run = (path: string, full_name: string) => ({ path: `.github/workflows/${path}`, head_repository: { full_name } });
    const options = { repository, workflows: ['ci-docs.yml'] };
    expect(watched(run('ci-docs.yml', repository), options)).toBe(true);
    expect(watched(run('deploy-dev.yml', repository), options)).toBe(false);
    expect(watched(run('ci-docs.yml', 'someone/repo'), options)).toBe(false);
  });

  it('tries one machine at a time after one left without a job, until a job is taken', () => {
    const runner = (id: number, status: string, name = `mfp-dev-ci-runner-${id}`) => ({ id, name, status, busy: false });
    const booting = { ...machine(1), Tags: [{ Key: 'Runner', Value: 'mfp-dev-ci-runner-2' }] };
    const runners = [runner(1, 'offline'), runner(2, 'offline'), runner(3, 'online'), runner(4, 'offline', 'other-4')];
    expect(unused(runners, [booting], 'mfp-dev-ci-runner').map(({ id }) => id)).toEqual([1]);
    // Spot took the machine back in the middle of the job.
    expect(unused([{ ...runner(5, 'offline'), busy: true }], [], 'mfp-dev-ci-runner')).toEqual([]);
    expect(allowed({ max: 6, idle: 0, busy: false })).toBe(6);
    expect(allowed({ max: 6, idle: 1, busy: false })).toBe(1);
    expect(allowed({ max: 6, idle: 1, busy: true })).toBe(6);
  });

  it('gives up on a machine older than any job, and tries spot everywhere before on demand', () => {
    expect(stuck([machine(10), machine(56)], now).map(({ InstanceId }) => InstanceId)).toEqual(['i-56']);
    expect(placements(['t1', 't2'], ['a', 'b']).map(({ spot }) => spot)).toEqual([true, true, true, true, false, false, false, false]);
  });
});

describe('workflows', () => {
  const dir = join(import.meta.dirname, '../../../.github/workflows');
  const files = readdirSync(dir).filter((file) => file.endsWith('.yml')).map((file) => ({ file, text: readFileSync(join(dir, file), 'utf8') }));

  it('get a machine when, and only when, one of their jobs may ask for it', () => {
    const asking = files.filter(({ text }) => /vars\.MFP_(CI|ANDROID)_RUNNER/.test(text)).map(({ file }) => file);
    expect(asking.toSorted()).toEqual([...dev.ciRunners!.workflows].toSorted());
  });

  it('never send there a job of a fork, nor one with a secret or an AWS role, except the cdk diff (DEC-2571)', () => {
    const jobs = files.flatMap(({ text }) => (text.split(/^jobs:\n/m)[1] ?? '').split(/^(?=  [\w-]+:\n)/m));
    const ours = jobs.filter((job) => /vars\.MFP_(CI|ANDROID)_RUNNER/.test(job));
    expect(ours.length).toBeGreaterThan(0);
    const privileged = ours.filter((job) => /secrets\.|id-token/.test(job));
    expect(privileged.map((job) => job.trim().split('\n')[0])).toEqual(['diff:']);
    expect(privileged[0]).toContain('role/mfp-ci-plan');
    for (const job of ours) {
      expect(job).toContain('github.event.pull_request.head.repo.full_name == github.repository');
    }
  });
});

describe('boot script', () => {
  const script = userData({ jitConfig: 'abc=', repository });

  it('is valid bash, small enough for EC2 and always turns the machine off', () => {
    execFileSync('bash', ['-n'], { input: script });
    // A JIT config takes about 5 KB of the 16 KB.
    expect(script.length).toBeLessThan(10_000);
    expect(script).toContain("trap 'shutdown -P now' EXIT");
  });

  it('refuses a job of a fork before its first step', () => {
    const hook = script.split("<<'HOOK'\n")[1]!.split('\nHOOK\n')[0]!;
    const dir = mkdtempSync(join(tmpdir(), 'mfp-hook-'));
    onTestFinished(() => rmSync(dir, { recursive: true }));
    const file = join(dir, 'event.json');
    const run = (event: object) => {
      writeFileSync(file, JSON.stringify(event));
      execFileSync('bash', ['-c', hook], { env: { ...process.env, GITHUB_EVENT_PATH: file }, stdio: 'pipe' });
    };
    const base = { repository: { full_name: repository } };
    expect(() => run(base)).not.toThrow();
    expect(() => run({ ...base, pull_request: { head: { repo: { full_name: repository } } } })).not.toThrow();
    expect(() => run({ ...base, pull_request: { head: { repo: { full_name: 'someone/repo' } } } })).toThrow();
    expect(() => run({ ...base, pull_request: { head: { repo: null } } })).toThrow();
  });
});

describe('stack', () => {
  const config: EnvConfig = { ...dev, account: '111111111111' };
  const app = new App();
  const template = Template.fromStack(new CiRunnersStack(app, 'mfp-dev-ci-runners', config, dev.ciRunners!, { env: { account: config.account, region: config.region } }));
  const statements = Object.values(template.findResources('AWS::IAM::Policy')).flatMap(
    (policy) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[]; Condition?: object }[],
  );

  it('keeps at most six machines and one launch at a time', () => {
    template.hasResourceProperties('AWS::Lambda::Function', { Environment: { Variables: { MAX_RUNNERS: '6' } } });
    template.hasResourceProperties('AWS::Events::Rule', { ScheduleExpression: 'rate(1 minute)' });
  });

  it('needs no lookup in the account, because the CI synthesizes without credentials', () => {
    expect(app.synth().manifest.missing ?? []).toEqual([]);
    const zones = Object.values(template.findResources('AWS::EC2::Subnet')).map((subnet) => subnet['Properties'].AvailabilityZone);
    expect(zones).toEqual(['us-east-1a', 'us-east-1b', 'us-east-1d']);
  });

  it('lets nothing in, and out only to the web', () => {
    template.resourceCountIs('AWS::EC2::SecurityGroup', 1);
    template.resourceCountIs('AWS::EC2::NatGateway', 0);
    template.resourceCountIs('AWS::EC2::SecurityGroupIngress', 0);
    const [group] = Object.values(template.findResources('AWS::EC2::SecurityGroup'));
    expect(group!['Properties'].SecurityGroupIngress).toBeUndefined();
    expect(group!['Properties'].SecurityGroupEgress.map((rule: { FromPort: number }) => rule.FromPort)).toEqual([443, 80]);
  });

  it('gives the machines no role, and ends only its own', () => {
    template.resourceCountIs('AWS::IAM::InstanceProfile', 0);
    const actions = statements.flatMap(({ Action }) => Action);
    expect(actions).not.toContain('iam:PassRole');
    const of = (action: string) => statements.filter(({ Action }) => [Action].flat().includes(action));
    expect(of('ec2:TerminateInstances')).toMatchObject([{ Condition: { StringEquals: { 'ec2:ResourceTag/Name': 'mfp-dev-ci-runner' } } }]);
    expect(of('ec2:RunInstances')[0]).toMatchObject({ Condition: { StringEquals: { 'aws:RequestTag/Name': 'mfp-dev-ci-runner', 'ec2:MetadataHttpTokens': 'required' } } });
    expect(of('ec2:RunInstances')).toHaveLength(3);
    expect(of('ec2:RunInstances')[2]).toMatchObject({ Condition: { StringEquals: { 'ec2:Owner': ['099720109477', 'amazon'] } } });
    expect(of('ec2:CreateTags')).toMatchObject([{ Condition: { StringEquals: { 'ec2:CreateAction': 'RunInstances' } } }]);
  });

  it('never exists in prod', () => {
    expect(() => validate({ ...config, name: 'prod', data: { retainOnDelete: true, deletionProtection: true, pointInTimeRecovery: true }, auth: { ...config.auth, restrictToAllowlist: false, testAccounts: false, memberMcp: undefined }, observability: { ...config.observability, alarmEmail: 'a@example.com' } })).toThrow('CI runners');
  });
});
