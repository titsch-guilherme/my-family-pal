import type { ReminderChoices } from '@mfp/servico-notificacoes-shared';
import type { IdempotencyRecord } from '@mfp/service-kit';
import type { DomainEvent } from '../domain/events.ts';
import type { Device } from '../domain/reminder.ts';

export interface Account {
  readonly choices: ReminderChoices;
  /** 0 while the person never chose. */
  readonly version: number;
  readonly devices: ReadonlyArray<Device>;
  /** By an operator: no reminder goes out and nothing here answers. */
  readonly blocked: boolean;
}

export interface EventMetadata {
  readonly correlationId: string;
  readonly traceparent: string;
  readonly causationId: string;
  readonly actorType: 'user' | 'assistant' | 'admin' | 'system';
}

export interface Registration {
  readonly userId: string;
  readonly device: Device;
  /** Who had the device, as read before: it leaves that account in the same write. */
  readonly previousOwner: string | undefined;
  /** Devices that make room for this one. */
  readonly leaving: ReadonlyArray<string>;
  /** Only when the device is new to the account. */
  readonly event: DomainEvent | undefined;
  readonly meta: EventMetadata;
  readonly idempotency: IdempotencyRecord;
}

/**
 * Choices and devices of a person, read consistently. The writes throw `DuplicateRequestError` when the Idempotency-Key
 * was already written, and `ConcurrentUpdateError` when what was read changed.
 */
export interface AccountStore {
  account(userId: string): Promise<Account>;
  ownerOf(deviceId: string): Promise<string | undefined>;
  saveChoices(change: { readonly userId: string; readonly choices: ReminderChoices; readonly version: number; readonly idempotency: IdempotencyRecord }): Promise<void>;
  register(registration: Registration): Promise<void>;
  /** Nothing happens when the device is of somebody else, or of nobody. */
  unregister(userId: string, deviceId: string): Promise<void>;
  /** Takes out a device whose token was refused, unless it has another token by now. */
  dropRefused(userId: string, device: Device): Promise<void>;
  /** The sessions of the account ended at `at`: its devices leave, except one that registered again since. The choices stay. */
  endSessions(userId: string, at: string): Promise<void>;
  /** `order` grows with the events of the account: an older one changes nothing. */
  setBlocked(userId: string, blocked: boolean, order: string): Promise<void>;
  /** Everything about an account that was deleted. */
  erase(userId: string): Promise<void>;
}

export class ConcurrentUpdateError extends Error {
  override readonly name = 'ConcurrentUpdateError';
}
