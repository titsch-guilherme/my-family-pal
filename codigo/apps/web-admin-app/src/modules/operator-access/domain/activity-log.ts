/** Port: when the operator last used the dashboard, shared by its tabs. */
export interface ActivityLog {
  read(): number | null;
  write(at: number): void;
  clear(): void;
  /** Another tab cleared the record, even if a new sign-in has written it again since. Returns the unsubscribe. */
  onClearedElsewhere(listener: () => void): () => void;
}
