/** Last use of each app by an account, kept by the sign-in triggers (query side): what the operators see as sessions. */
export interface AccessLog {
  listAccesses(userId: string): Promise<ReadonlyArray<{ readonly lastUsedAt: string }>>;
}
