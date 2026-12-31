import { createHash } from 'node:crypto';
import type { Device, Notification } from '../../../domain/reminder.ts';
import type { PushOutcome, PushSender } from '../../../ports/delivery.ts';

/** `reminders.notificationHidden` of the text catalog: a test compares them. */
export const HIDDEN_TEXT = { 'pt-BR': 'Você tem um lembrete', 'en-US': 'You have a reminder' } as const;

const TIMEOUT = 10_000;
/** Seconds that Google and Apple keep trying a device that is off: after that it is no longer news. */
const TTL = 3600;

/** A copy sent again takes the place of the first one on the device, instead of showing twice. */
const collapseId = ({ familyId, reminderId }: Notification): string => createHash('sha256').update(JSON.stringify([familyId, reminderId])).digest('hex').slice(0, 32);

/**
 * Message of the FCM HTTP v1 API. The time goes as data and the app writes it, because only the device knows its time
 * zone (DEC-1244). Android builds the whole notification; iOS shows the title at once and the extension of the app fills
 * in the time, so without it the text is still right.
 */
export const messageOf = ({ pushToken: token, platform, locale }: Device, notification: Notification) => {
  const { familyId, category, target, details } = notification;
  const id = collapseId(notification);
  const data = {
    kind: 'reminder',
    familyId,
    category,
    target: JSON.stringify(target),
    ...(details ? { title: details.title, ...(details.itemAt ? { itemAt: details.itemAt } : {}) } : {}),
  };
  if (platform === 'android') return { token, data: { ...data, tag: id }, android: { priority: 'HIGH', ttl: `${TTL}s`, collapse_key: id } };
  return {
    token,
    data,
    notification: { ...(details ? { title: details.title } : {}), body: HIDDEN_TEXT[locale] },
    apns: {
      headers: { 'apns-priority': '10', 'apns-collapse-id': id, 'apns-expiration': String(Math.floor(Date.now() / 1000) + TTL) },
      payload: { aps: { category: `reminder-${category}`, sound: 'default', 'mutable-content': 1 } },
    },
  };
};

interface FcmError {
  readonly error?: {
    readonly details?: ReadonlyArray<{ readonly errorCode?: string; readonly fieldViolations?: ReadonlyArray<{ readonly field?: string }> }>;
  };
}

/** A refusal of the token takes the device out; a refusal of the message would be a mistake here, and must not. */
const outcomeOf = (status: number, body: FcmError): PushOutcome => {
  const details = body.error?.details ?? [];
  const code = details.find((d) => d.errorCode)?.errorCode;
  const fields = details.flatMap((d) => d.fieldViolations ?? []).map((v) => v.field);
  if (code === 'UNREGISTERED' || code === 'SENDER_ID_MISMATCH') return 'refused';
  if (status === 400 && code === 'INVALID_ARGUMENT' && fields.every((field) => field === 'message.token')) return 'refused';
  return status === 429 ? 'busy' : 'failed';
};

export class FcmPushSender implements PushSender {
  readonly #url: string;
  readonly #accessToken: () => Promise<string>;
  readonly #fetch: typeof fetch;

  constructor(projectId: string, accessToken: () => Promise<string>, fetcher: typeof fetch = fetch) {
    this.#url = `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`;
    this.#accessToken = accessToken;
    this.#fetch = fetcher;
  }

  async send(device: Device, notification: Notification): Promise<PushOutcome> {
    const response = await this.#fetch(this.#url, {
      method: 'POST',
      headers: { authorization: `Bearer ${await this.#accessToken()}`, 'content-type': 'application/json' },
      body: JSON.stringify({ message: messageOf(device, notification) }),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (response.ok) return 'accepted';
    return outcomeOf(response.status, (await response.json().catch(() => ({}))) as FcmError);
  }
}
