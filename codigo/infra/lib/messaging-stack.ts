// `mfp-<env>-messaging`: the environment's EventBridge bus (ADR-0019) with an archive for replay
// (03-cqrs-e-eventos §7: projections can be rebuilt from the archive).
import { Duration, Stack, type StackProps } from 'aws-cdk-lib';
import * as events from 'aws-cdk-lib/aws-events';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

export class MessagingStack extends Stack {
  readonly bus: events.EventBus;

  constructor(scope: Construct, id: string, config: EnvConfig, props: StackProps) {
    super(scope, id, props);
    this.bus = new events.EventBus(this, 'Bus', { eventBusName: `mfp-${config.name}-bus` });
    this.bus.archive('Archive', {
      archiveName: `mfp-${config.name}-bus-archive`,
      // Each event once, as the Pipe delivers it: the early copy of the commands (ADR-0019) is not kept.
      eventPattern: { source: [{ prefix: 'mfp/' }] as unknown as string[], detailType: [{ 'anything-but': { prefix: 'direct.' } }] as unknown as string[] },
      retention: Duration.days(config.name === 'prod' ? 365 : 30),
    });
  }
}
