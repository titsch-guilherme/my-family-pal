// Decisions of the CI runners, with no AWS or GitHub call, so the tests can read them.

/** A machine this young may not have taken its job yet, so the job still shows as queued. */
export const BOOT_MINUTES = 5;
/** Longer than the longest job allowed (40 min in ci-app-android) plus the boot: anything older is stuck. */
export const MAX_AGE_MINUTES = 55;

/** Runs worth reading the jobs of: ours, of a workflow that may ask for our label. */
export const watched = (run, { repository, workflows }) =>
  run.head_repository?.full_name === repository && workflows.includes(run.path.split('@')[0].replace('.github/workflows/', ''));

/** Queued jobs that ask for our label. Runs of forks never count (the runner refuses them too, see `userData`). */
export const wantedJobs = (run, jobs, { repository, label }) =>
  run.head_repository?.full_name === repository ? jobs.filter((job) => job.status === 'queued' && job.labels.includes(label)) : [];

const age = (instance, now) => (now - new Date(instance.LaunchTime).getTime()) / 60_000;

export const stuck = (instances, now) => instances.filter((instance) => age(instance, now) > MAX_AGE_MINUTES);

/**
 * Runners whose machine is gone and that never took a job: GitHub removes the ones that ran one. `Runner` is the tag
 * that ties a live machine to its runner, which also shows as offline while the machine boots. A busy one lost its machine
 * in the middle of a job (spot): it did take one, and GitHub may refuse to delete it.
 */
export const unused = (runners, instances, name) => {
  const live = new Set(instances.flatMap(({ Tags = [] }) => Tags.filter(({ Key }) => Key === 'Runner').map(({ Value }) => Value)));
  return runners.filter((runner) => runner.name.startsWith(`${name}-`) && runner.status === 'offline' && !runner.busy && !live.has(runner.name));
};

/**
 * Machines allowed now. If one left without a job and none has a job, GitHub may not be handing jobs out (2026-12-30):
 * one machine at a time keeps trying, instead of `max` of them being replaced every five minutes for nothing.
 */
export const allowed = ({ max, idle, busy }) => (idle > 0 && !busy ? Math.min(1, max) : max);

/** How many machines to start: one per queued job that no booting machine will take, up to the limit. */
export const missing = ({ queued, instances, max, now }) => {
  const booting = instances.filter((instance) => age(instance, now) < BOOT_MINUTES).length;
  return Math.max(0, Math.min(max - instances.length, queued - booting));
};

/** Spot in every type and zone first, then on demand. */
export const placements = (types, subnets) =>
  [true, false].flatMap((spot) => types.flatMap((type) => subnets.map((subnet) => ({ spot, type, subnet }))));

/** Another type or zone may still have room after these. */
export const NO_CAPACITY = new Set([
  'InsufficientInstanceCapacity', 'MaxSpotInstanceCountExceeded', 'SpotMaxPriceTooLow', 'Unsupported', 'VcpuLimitExceeded',
]);

const RUNNER = { version: '2.338.0', sha256: 'af4b794c1bc41d73d40535e3fe092a39f9679cd8d965954c2aca25a05ca41d32' };
const ANDROID_TOOLS = { file: 'commandlinetools-linux-17093898_latest.zip', sha1: '004febf4fc1c08a429c3a8bb9811ce5b48c69652' };

/**
 * Boot script of a machine that runs one job and terminates (its shutdown behavior is `terminate`). The machine has no
 * AWS role; the runner user has no sudo and does not reach the instance metadata.
 */
export const userData = ({ jitConfig, repository }) => `#!/bin/bash
set -euo pipefail
shutdown -P +${MAX_AGE_MINUTES - 5}
trap 'shutdown -P now' EXIT
export DEBIAN_FRONTEND=noninteractive
# libatomic1: Node 26 does not start without it, and the plain Ubuntu image does not have it.
apt-get update -q
apt-get install -yq curl git iptables jq libatomic1 openjdk-21-jre-headless python3 unzip zip zstd

useradd --create-home --shell /bin/bash runner
iptables -I OUTPUT -d 169.254.169.254 -m owner --uid-owner runner -j DROP

mkdir -p /opt/runner /opt/hooks /opt/android-sdk/cmdline-tools
curl -fsSL --retry 5 -o /tmp/runner.tar.gz https://github.com/actions/runner/releases/download/v${RUNNER.version}/actions-runner-linux-x64-${RUNNER.version}.tar.gz
echo '${RUNNER.sha256}  /tmp/runner.tar.gz' | sha256sum -c -
tar -xzf /tmp/runner.tar.gz -C /opt/runner
/opt/runner/bin/installdependencies.sh

curl -fsSL --retry 5 -o /tmp/android.zip https://dl.google.com/android/repository/${ANDROID_TOOLS.file}
echo '${ANDROID_TOOLS.sha1}  /tmp/android.zip' | sha1sum -c -
unzip -q /tmp/android.zip -d /tmp/android
mv /tmp/android/cmdline-tools /opt/android-sdk/cmdline-tools/latest
sdk=/opt/android-sdk/cmdline-tools/latest/bin/sdkmanager
(yes || true) | $sdk --licenses > /dev/null
$sdk 'platforms;android-37.1' 'platforms;android-36' 'build-tools;36.0.0' 'platform-tools' > /dev/null

# Runs before the first step of the job; any other exit code fails the job without running it.
cat > /opt/hooks/only-this-repository.sh <<'HOOK'
#!/bin/bash
set -euo pipefail
head=$(jq -r 'if .pull_request then .pull_request.head.repo.full_name else .repository.full_name end' "$GITHUB_EVENT_PATH")
if [ "$head" != '${repository}' ]; then echo "This runner only takes jobs of ${repository}."; exit 1; fi
HOOK
chmod 755 /opt/hooks/only-this-repository.sh
cat > /opt/runner/.env <<'ENV'
ACTIONS_RUNNER_HOOK_JOB_STARTED=/opt/hooks/only-this-repository.sh
ANDROID_HOME=/opt/android-sdk
LANG=C.UTF-8
LC_ALL=C.UTF-8
ENV
chown -R runner:runner /opt/runner /opt/android-sdk

# A canceled run leaves the machine without a job: it goes away after 5 minutes.
(
  for _ in $(seq 30); do
    sleep 10
    if pgrep -f Runner.Worker > /dev/null; then exit 0; fi
  done
  shutdown -P now
) &

cd /opt/runner
runuser -u runner -- ./run.sh --jitconfig '${jitConfig}'
`;
