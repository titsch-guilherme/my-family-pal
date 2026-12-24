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

/** In memory only: the text may say something about a person. */
export interface ReasonBook {
  current(recordId: string): Reason | null;
  give(recordId: string, reason: Reason): void;
  /** The other records of the same family take the reason of this one, and its deadline. */
  share(recordId: string, familyRecordIds: readonly string[]): void;
}

export function createReasonBook(now: () => number): ReasonBook {
  const given = new Map<string, { readonly reason: Reason; readonly until: number }>();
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
  };
}
