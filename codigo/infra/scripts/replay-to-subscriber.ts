// Replays the environment bus archive into the rules of one subscriber (DEC-190). A service that starts listening to
// another service's events after they happened (e.g. `servico-saude`, whose `mfp.family.*` rule only exists since its
// first deploy) has an empty projection of them, and every access check fails (`not-a-family-member`). The projectors
// are idempotent (they ignore an event older than what they already hold), so replaying is safe and can be repeated.
//
//   node scripts/replay-to-subscriber.ts --profile mfp-dev --env dev --rule mfp-dev-saude-projector-family
//   node scripts/replay-to-subscriber.ts ... --from 2026-12-09T00:00:00Z --to 2026-12-13T18:45:00Z --dry-run
//
// Defaults: --from is the archive's creation time, --to is now. The archive keeps 30 days in dev and 365 in prod (`RetentionDays` of
// `mfp-<env>-bus-archive`): a service subscribing later than that needs its own backfill from the owner's read model.
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    profile: { type: 'string' },
    env: { type: 'string' },
    rule: { type: 'string', multiple: true },
    from: { type: 'string' },
    to: { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
  },
});

const { profile, env } = values;
const rules = values.rule ?? [];
if (!profile || !env || rules.length === 0) {
  console.error('usage: replay-to-subscriber.ts --profile <aws profile> --env <dev|prod> --rule <rule name> [--rule ...] [--from ISO] [--to ISO] [--dry-run]');
  process.exit(2);
}

const aws = (...args: string[]): unknown =>
  JSON.parse(execFileSync('aws', [...args, '--profile', profile, '--output', 'json'], { encoding: 'utf8' }) || '{}');

const bus = `mfp-${env}-bus`;
const archiveName = `mfp-${env}-bus-archive`;
const archive = aws('events', 'describe-archive', '--archive-name', archiveName) as { ArchiveArn: string; EventSourceArn: string; CreationTime: string | number };
const ruleArns = rules.map((name) => (aws('events', 'describe-rule', '--name', name, '--event-bus-name', bus) as { Arn: string }).Arn);
// The CLI prints timestamps as ISO 8601 by default, or as epoch seconds when `cli_timestamp_format` is `none`.
const created = typeof archive.CreationTime === 'number' ? archive.CreationTime * 1000 : archive.CreationTime;
const from = values.from ?? new Date(created).toISOString();
const to = values.to ?? new Date().toISOString();
const replayName = `${env}-replay-${Date.now()}`.slice(0, 64);
const destination = JSON.stringify({ Arn: archive.EventSourceArn, FilterArns: ruleArns });

console.log(`archive ${archive.ArchiveArn}\nrules   ${ruleArns.join(', ')}\nwindow  ${from} .. ${to}\nreplay  ${replayName}`);
if (values['dry-run']) process.exit(0);

aws('events', 'start-replay', '--replay-name', replayName, '--event-source-arn', archive.ArchiveArn, '--event-start-time', from, '--event-end-time', to, '--destination', destination);
for (;;) {
  const r = aws('events', 'describe-replay', '--replay-name', replayName) as { State: string; StateReason?: string };
  if (r.State === 'COMPLETED') break;
  if (r.State === 'FAILED' || r.State === 'CANCELLED') {
    console.error(`replay ${r.State}: ${r.StateReason ?? ''}`);
    process.exit(1);
  }
  execFileSync('sleep', ['5']);
}
console.log('replay completed; check the projector DLQ and its logs');
