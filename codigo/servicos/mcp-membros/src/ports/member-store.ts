export interface Confirmation {
  readonly id: string;
  readonly personId: string;
  readonly connectionId: string;
  /** Hash of the tool, of its data and of what the preview said: the data itself is not kept. */
  readonly fingerprint: string;
}

/** The only state of the server: confirmations that wait and counters, all with an end. */
export interface MemberStore {
  /** Counts one call; the seconds to wait when it is over a limit. */
  takeCall(personId: string, now: Date): Promise<number | undefined>;
  /** Counts a change when it still goes out without a preview; `false` when it needs one. Two at once never share the last place. */
  takeFreeChange(personId: string, now: Date): Promise<boolean>;
  /** Counts a change the person confirmed. */
  countChange(personId: string, now: Date): Promise<void>;
  keep(confirmation: Confirmation, expiresAt: Date): Promise<void>;
  /** `true` once, and only for the same person, connection and fingerprint, in time. */
  use(confirmation: Confirmation, now: Date): Promise<boolean>;
}
