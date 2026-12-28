// Why an operator opens a record (RN-BKO-VISAO-002): asked once and good for that family for 30 minutes.

export const REASON_KINDS = ['support', 'privacy', 'abuse', 'data-correction', 'other'] as const;
export type ReasonKind = (typeof REASON_KINDS)[number];

export interface Reason {
  readonly kind: ReasonKind;
  /** Free text or the number of the case. */
  readonly text: string;
}

export const REASON_TEXT_LIMIT = 200;
export const REASON_LASTS_MS = 30 * 60_000;

/** A reason that crosses a sign-in: the records it opens, who gave it and its deadline. */
export interface KeptReason {
  readonly operatorId: string;
  readonly recordIds: readonly string[];
  readonly reason: Reason;
  readonly until: number;
}

export interface KeptReasonStore {
  save(kept: KeptReason): void;
  /** Erases what it reads. */
  take(): KeptReason | null;
}

/** In memory, because the text may say something about a person; it leaves it only to cross a sign-in (`kept`). */
export interface ReasonBook {
  current(recordId: string): Reason | null;
  give(recordId: string, reason: Reason): void;
  /** The other records of the same family take the reason of this one, and its deadline. */
  share(recordId: string, familyRecordIds: readonly string[]): void;
  /** The reason that opened this record, with the other records it opens. */
  kept(recordId: string): Omit<KeptReason, 'operatorId'> | null;
}

export function createReasonBook(now: () => number, brought: Omit<KeptReason, 'operatorId'> | null = null): ReasonBook {
  const given = new Map<string, { readonly reason: Reason; readonly until: number }>();
  if (brought) {
    const entry = { reason: brought.reason, until: brought.until };
    for (const id of brought.recordIds) given.set(id, entry);
  }
  const valid = (id: string) => {
    const entry = given.get(id);
    return entry && entry.until > now() ? entry : undefined;
  };
  return {
    current: (id) => valid(id)?.reason ?? null,
    give: (id, reason) => void given.set(id, { reason, until: now() + REASON_LASTS_MS }),
    share(id, others) {
      const entry = valid(id);
      if (entry) for (const other of others) if (!valid(other)) given.set(other, entry);
    },
    kept(id) {
      const entry = valid(id);
      return entry ? { ...entry, recordIds: [...given].filter(([, other]) => other === entry).map(([recordId]) => recordId) } : null;
    },
  };
}
