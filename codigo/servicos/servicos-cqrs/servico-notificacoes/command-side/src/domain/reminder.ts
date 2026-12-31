// A reminder as this service keeps it. It does not know chores or events (ADR-0089, item 1): it has a time, who to tell,
// one of two categories to choose by, and where the tap goes, which it hands to the app as it came.
export type Category = 'chore' | 'event';

export interface Reminder {
  readonly familyId: string;
  readonly reminderId: string;
  /** The newest event about it: an older one arriving late changes nothing. */
  readonly lastEventId: string;
  readonly cancelled: boolean;
  readonly fireAt: string;
  /** Time of the item, for the text; `null` when it lasts the whole day. */
  readonly itemAt: string | null;
  readonly recipientMemberIds: ReadonlyArray<string>;
  readonly category: Category;
  readonly target: Readonly<Record<string, unknown>>;
  readonly encryptedTitle: string;
  /** Epoch in seconds: once it is over nobody needs it. */
  readonly expiresAt: number;
}

export interface Member {
  readonly memberId: string;
  readonly userId: string | null;
  readonly active: boolean;
}

export interface Device {
  readonly deviceId: string;
  readonly platform: 'android' | 'ios';
  readonly pushToken: string;
  readonly locale: 'pt-BR' | 'en-US';
  readonly registeredAt: string;
}

/** What goes to one device. `details` is `null` when the person hides them: then the title never leaves this service. */
export interface Notification {
  readonly familyId: string;
  readonly reminderId: string;
  readonly fireAt: string;
  readonly category: Category;
  readonly target: Readonly<Record<string, unknown>>;
  readonly details: { readonly title: string; readonly itemAt: string | null } | null;
}

const HOUR = 60 * 60_000;
/** After this it would say something is about to happen that is over. */
export const TOO_LATE = HOUR;
const KEPT = 48 * HOUR;

export const isTooLate = (fireAt: string, now: Date): boolean => now.getTime() - Date.parse(fireAt) > TOO_LATE;
export const expiryOf = (fireAt: string, now: Date): number => Math.floor((Math.max(Date.parse(fireAt), now.getTime()) + KEPT) / 1000);

/** Accounts among the people of a reminder, each once, of those still in the family. */
export const accountsOf = (members: ReadonlyArray<Member>, recipients: ReadonlyArray<string>): string[] => [
  ...new Set(members.flatMap((m) => (m.active && m.userId !== null && recipients.includes(m.memberId) ? [m.userId] : []))),
];
