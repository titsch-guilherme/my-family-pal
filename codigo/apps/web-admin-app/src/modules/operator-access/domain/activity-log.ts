import type { LastUse, SharedEnd } from './session-policy.ts';

/** Port: when the operator last used the dashboard, shared by its tabs. */
export interface ActivityLog {
  read(): LastUse;
  write(at: number): void;
  /** The session is over in every tab. */
  end(reason: SharedEnd): void;
  /** Another tab ended the session, even if a new sign-in has written the record again since. Returns the unsubscribe. */
  onEndedElsewhere(listener: (reason: SharedEnd) => void): () => void;
}
