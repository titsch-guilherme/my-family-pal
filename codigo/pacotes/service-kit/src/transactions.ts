interface Client {
  send(command: unknown): Promise<unknown>;
}

const ATTEMPTS = 6;
const FIRST_WAIT_MS = 20;

/** Reasons of a cancelled transaction, one for each of its items. Empty for any other error. */
export const cancellationCodes = (error: unknown): readonly (string | undefined)[] => {
  const { name, CancellationReasons } = (error ?? {}) as { name?: string; CancellationReasons?: { Code?: string }[] };
  return name === 'TransactionCanceledException' ? (CancellationReasons ?? []).map(({ Code }) => Code) : [];
};

/** Stopped only by a transaction on the same item at the same moment: a transaction is cancelled, a single write refused. */
export const isTransactionConflict = (error: unknown): boolean => {
  const codes = cancellationCodes(error).filter((code) => code && code !== 'None');
  return (error as { name?: string } | undefined)?.name === 'TransactionConflictException' || (codes.length > 0 && codes.every((code) => code === 'TransactionConflict'));
};

/**
 * Sends a write and, when it met a transaction on the same item, sends it again within about a second. A consumer that
 * gives up waits for the queue (180 s). A failed condition is an answer, so it goes up at once.
 */
export const sendPastConflicts = async (client: Client, command: unknown, wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))): Promise<unknown> => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await client.send(command);
    } catch (error) {
      if (attempt >= ATTEMPTS || !isTransactionConflict(error)) throw error;
      await wait(FIRST_WAIT_MS * 2 ** (attempt - 1) * (0.5 + Math.random()));
    }
  }
};
