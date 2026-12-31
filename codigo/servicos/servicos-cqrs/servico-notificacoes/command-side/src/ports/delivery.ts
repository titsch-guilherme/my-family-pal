import type { Device, Notification } from '../domain/reminder.ts';

/** A reminder to be sent at a time. It carries only ids: what to say is read when it goes out. */
export interface Delivery {
  readonly familyId: string;
  readonly reminderId: string;
  readonly fireAt: string;
  /** Times it was tried before. */
  readonly attempt: number;
}

/** Calls for a delivery at its time, even when nobody is using the app. */
export interface Schedules {
  /** Asking again for the same reminder and time changes nothing. */
  schedule(delivery: Delivery): Promise<void>;
  /** Best effort: a delivery that no longer holds is dropped when it arrives. */
  unschedule(delivery: Delivery): Promise<void>;
}

/** Hands a delivery over now, or in up to 15 minutes. */
export interface DeliveryQueue {
  send(delivery: Delivery, delaySeconds: number): Promise<void>;
}

/** `refused`: the token is no longer good. `busy`: they asked for at least a minute. `failed`: try again soon. */
export type PushOutcome = 'accepted' | 'refused' | 'busy' | 'failed';

/** `status` and `code` say why it was not accepted, for the log; never the token or what FCM answered. */
export interface PushAnswer {
  readonly outcome: PushOutcome;
  readonly status?: number;
  readonly code?: string;
}

export interface PushSender {
  send(device: Device, notification: Notification): Promise<PushAnswer>;
}
