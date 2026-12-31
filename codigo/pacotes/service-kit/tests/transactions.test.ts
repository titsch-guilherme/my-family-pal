import { describe, expect, it } from 'vitest';
import { sendPastConflicts } from '../src/transactions.ts';

const cancelled = (...codes: string[]) => Object.assign(new Error('cancelled'), { name: 'TransactionCanceledException', CancellationReasons: codes.map((Code) => ({ Code })) });

/** Fails with each error in turn, and then works. */
const run = async (...errors: Error[]) => {
  const waits: number[] = [];
  let sends = 0;
  const client = { send: () => (++sends <= errors.length ? Promise.reject(errors[sends - 1]) : Promise.resolve()) };
  const error = await sendPastConflicts(client, {}, async (ms) => void waits.push(ms)).catch((e: unknown) => e);
  return { sends, waits, error };
};

describe('transactions that meet on the same item', () => {
  it('are tried again, each time after a longer wait, for about a second', async () => {
    const conflict = cancelled('TransactionConflict', 'None');
    // A single write that meets a transaction is refused by another name.
    const refused = Object.assign(new Error('refused'), { name: 'TransactionConflictException' });
    expect(await run(conflict, refused)).toMatchObject({ sends: 3, waits: [expect.any(Number), expect.any(Number)] });
    const { sends, waits, error } = await run(...Array.from({ length: 10 }, () => conflict));
    expect([sends, waits.length, error]).toEqual([6, 5, conflict]);
    expect(waits.reduce((sum, ms) => sum + ms)).toBeLessThan(1_000);
  });

  it.each([cancelled('ConditionalCheckFailed', 'TransactionConflict'), cancelled('None', 'ThrottlingError'), new Error('down')])('any other answer goes up at once', async (error) => {
    expect(await run(error)).toMatchObject({ sends: 1, waits: [], error });
  });
});
