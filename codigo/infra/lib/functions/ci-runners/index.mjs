// Starts the CI runners of the repository in EC2: every minute it looks for queued jobs that ask for our label and starts
// one disposable machine per job, up to MAX_RUNNERS (07-devops/ci-cd §5.2). Uses the SDK of the Lambda runtime.
import { randomUUID } from 'node:crypto';
import { DescribeInstancesCommand, EC2Client, RunInstancesCommand, TerminateInstancesCommand } from '@aws-sdk/client-ec2';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { allowed, missing, NO_CAPACITY, placements, stuck, unused, userData, wantedJobs, watched } from './fleet.mjs';

const { REPOSITORY, LABEL, TOKEN_SECRET, SECURITY_GROUP, IMAGE, NAME } = process.env;
const MAX = Number(process.env.MAX_RUNNERS);
const WORKFLOWS = process.env.WORKFLOWS.split(',');
const TYPES = process.env.INSTANCE_TYPES.split(',');
const SUBNETS = process.env.SUBNETS.split(',');

const PAGE = 50;
/** Runs looked at in a minute: 40 are 2,400 calls an hour, of the 5,000 the token has. */
const MAX_READ = 40;

const ec2 = new EC2Client({});
const secrets = new SecretsManagerClient({});

const liveInstances = async () => {
  const { Reservations = [] } = await ec2.send(new DescribeInstancesCommand({
    Filters: [{ Name: 'tag:Name', Values: [NAME] }, { Name: 'instance-state-name', Values: ['pending', 'running'] }],
  }));
  return Reservations.flatMap(({ Instances = [] }) => Instances);
};

const github = (token) => async (method, path, body) => {
  const response = await fetch(`https://api.github.com/repos/${REPOSITORY}/${path}`, {
    method,
    headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}`, 'x-github-api-version': '2022-11-28' },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`GitHub ${method} ${path.split('?')[0]}: ${response.status}`);
  return response.status === 204 ? undefined : response.json();
};

/**
 * Runs of one status, newest first, as GitHub lists them. Only the count of waiting jobs matters, and old runs may be
 * stuck asking for GitHub's own runners: read first, they would use up MAX_READ and hide the ones that ask for ours.
 */
const newestRuns = async function* (api, status) {
  for (let n = 1; ; n += 1) {
    const { workflow_runs: runs } = await api('GET', `actions/runs?status=${status}&per_page=${PAGE}&page=${n}`);
    yield* runs;
    if (runs.length < PAGE) return;
  }
};

/** Stops at MAX, since more would not change what is started, and at MAX_READ, to stay under the hourly limit of the token. */
const queuedJobs = async (api) => {
  let queued = 0;
  let read = 0;
  for (const status of ['in_progress', 'queued']) {
    for await (const run of newestRuns(api, status)) {
      if (!watched(run, { repository: REPOSITORY, workflows: WORKFLOWS })) continue;
      const { jobs } = await api('GET', `actions/runs/${run.id}/jobs?per_page=100`);
      queued += wantedJobs(run, jobs, { repository: REPOSITORY, label: LABEL }).length;
      read += 1;
      if (queued >= MAX || read >= MAX_READ) return queued;
    }
  }
  return queued;
};

const start = async (api) => {
  const { runner, encoded_jit_config: jitConfig } = await api('POST', 'actions/runners/generate-jitconfig', {
    name: `${NAME}-${randomUUID().slice(0, 8)}`, runner_group_id: 1, labels: [LABEL],
  });
  const tags = [{ Key: 'Name', Value: NAME }, { Key: 'Runner', Value: runner.name }, ...JSON.parse(process.env.TAGS)];
  try {
    for (const { spot, type, subnet } of placements(TYPES, SUBNETS)) {
      try {
        await ec2.send(new RunInstancesCommand({
          ImageId: IMAGE,
          InstanceType: type,
          MinCount: 1,
          MaxCount: 1,
          InstanceInitiatedShutdownBehavior: 'terminate',
          ...(spot ? { InstanceMarketOptions: { MarketType: 'spot' } } : {}),
          MetadataOptions: { HttpTokens: 'required', HttpPutResponseHopLimit: 1 },
          BlockDeviceMappings: [{ DeviceName: '/dev/sda1', Ebs: { VolumeSize: 40, VolumeType: 'gp3', Encrypted: true, DeleteOnTermination: true } }],
          NetworkInterfaces: [{ DeviceIndex: 0, SubnetId: subnet, Groups: [SECURITY_GROUP], AssociatePublicIpAddress: true }],
          TagSpecifications: ['instance', 'volume'].map((ResourceType) => ({ ResourceType, Tags: tags })),
          UserData: Buffer.from(userData({ jitConfig, repository: REPOSITORY })).toString('base64'),
        }));
        console.log(JSON.stringify({ message: 'runner started', runner: runner.name, type, spot }));
        return;
      } catch (error) {
        if (!NO_CAPACITY.has(error?.name)) throw error;
      }
    }
    throw new Error('No type or zone has room for a runner.');
  } catch (error) {
    await api('DELETE', `actions/runners/${runner.id}`);
    throw error;
  }
};

/** Undefined until the owner saves the token (runbook in 07-devops/operacao §3.4): not an error, nothing to start yet. */
const readToken = async () => {
  try {
    const { SecretString } = await secrets.send(new GetSecretValueCommand({ SecretId: TOKEN_SECRET }));
    return SecretString?.trim();
  } catch (error) {
    if (error?.name !== 'ResourceNotFoundException') throw error;
    console.warn(JSON.stringify({ message: 'no GitHub token saved yet' }));
    return undefined;
  }
};

export const handler = async () => {
  const now = Date.now();
  const all = await liveInstances();
  const old = stuck(all, now);
  if (old.length > 0) await ec2.send(new TerminateInstancesCommand({ InstanceIds: old.map(({ InstanceId }) => InstanceId) }));
  const instances = all.filter((instance) => !old.includes(instance));
  if (instances.length >= MAX) return;

  const token = await readToken();
  if (!token) return;
  const api = github(token);
  const queued = await queuedJobs(api);
  if (queued === 0) return;
  const { runners } = await api('GET', 'actions/runners?per_page=100');
  const idle = unused(runners, instances, NAME);
  const busy = runners.some((runner) => runner.busy && runner.name.startsWith(`${NAME}-`));
  // Jobs are being handed out again: forget the machines that waited in vain. Until then one is enough to remember it, and
  // a long outage does not fill the page above and hide the busy one.
  for (const { id } of busy ? idle : idle.slice(1)) await api('DELETE', `actions/runners/${id}`);
  const max = allowed({ max: MAX, idle: idle.length, busy });
  if (max < MAX) console.warn(JSON.stringify({ message: 'machines left without a job, trying one at a time', idle: idle.length }));
  const count = missing({ queued, instances, max, now });
  for (let i = 0; i < count; i += 1) await start(api);
};
