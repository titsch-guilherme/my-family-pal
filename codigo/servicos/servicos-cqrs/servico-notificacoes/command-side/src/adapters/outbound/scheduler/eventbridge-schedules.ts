import { ActionAfterCompletion, CreateScheduleCommand, DeleteScheduleCommand, FlexibleTimeWindowMode, SchedulerClient } from '@aws-sdk/client-scheduler';
import type { Clock } from '../../../ports/clock.ts';
import type { Delivery, DeliveryQueue, Schedules } from '../../../ports/delivery.ts';
import { deliveryMessage, deliveryName } from '../sqs/delivery-message.ts';

export interface SchedulerSettings {
  readonly group: string;
  /** Queue of the deliveries, and the role that lets the scheduler write to it. */
  readonly queueArn: string;
  readonly roleArn: string;
}

const MINUTE = 60_000;
/** A schedule may be up to a minute late, all that RNF-DISP-010 allows: it calls before, and the queue waits for the second. */
const AHEAD = 2 * MINUTE;
/** Sooner than this the queue alone does it: there would be no time for the schedule. */
const SOON = 5 * MINUTE;

const ignoring = async (name: string, call: Promise<unknown>): Promise<void> => {
  try {
    await call;
  } catch (error) {
    if (!(error instanceof Error) || error.name !== name) throw error;
  }
};

/** One schedule for each reminder and time, which deletes itself after calling (ADR-0089, item 3). It carries only ids. */
export class EventBridgeSchedules implements Schedules {
  readonly #settings: SchedulerSettings;
  readonly #queue: DeliveryQueue;
  readonly #clock: Clock;
  readonly #client: Pick<SchedulerClient, 'send'>;

  constructor(settings: SchedulerSettings, queue: DeliveryQueue, clock: Clock, client: Pick<SchedulerClient, 'send'> = new SchedulerClient({})) {
    this.#settings = settings;
    this.#queue = queue;
    this.#clock = clock;
    this.#client = client;
  }

  async schedule(delivery: Delivery): Promise<void> {
    const wait = Date.parse(delivery.fireAt) - this.#clock.now().getTime();
    if (wait <= SOON) return this.#queue.send(delivery, Math.max(0, Math.ceil(wait / 1000)));
    const { group, queueArn, roleArn } = this.#settings;
    const at = new Date(Date.parse(delivery.fireAt) - AHEAD).toISOString().slice(0, 19);
    return ignoring(
      'ConflictException',
      this.#client.send(
        new CreateScheduleCommand({
          GroupName: group,
          Name: deliveryName(delivery),
          ScheduleExpression: `at(${at})`,
          ScheduleExpressionTimezone: 'UTC',
          FlexibleTimeWindow: { Mode: FlexibleTimeWindowMode.OFF },
          ActionAfterCompletion: ActionAfterCompletion.DELETE,
          Target: { Arn: queueArn, RoleArn: roleArn, Input: JSON.stringify(deliveryMessage(delivery)), RetryPolicy: { MaximumEventAgeInSeconds: 3600, MaximumRetryAttempts: 20 } },
        }),
      ),
    );
  }

  unschedule(delivery: Delivery): Promise<void> {
    return ignoring('ResourceNotFoundException', this.#client.send(new DeleteScheduleCommand({ GroupName: this.#settings.group, Name: deliveryName(delivery) })));
  }
}
