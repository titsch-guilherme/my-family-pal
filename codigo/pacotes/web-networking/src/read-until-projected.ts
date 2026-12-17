/**
 * Waits between the reads. Together they reach 2 s, the p95 target for a command to show up in the queries
 * (RNF-CQRS-CONS-001).
 */
const DELAYS_MS = [500, 1500] as const;

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new DOMException('aborted', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop);
      resolve();
    }, ms);
    if (signal?.aborted) stop();
    else signal?.addEventListener('abort', stop, { once: true });
  });

/**
 * Reads again, for up to 2 s, while the answer may only mean that the projection has not caught up with the command.
 * Returns the last answer when it never changes. A failed read is not repeated here: it rejects right away.
 */
export async function readUntilProjected<T>(read: () => Promise<T>, isProjected: (answer: T) => boolean, signal?: AbortSignal): Promise<T> {
  let answer = await read();
  for (const delay of DELAYS_MS) {
    if (isProjected(answer)) break;
    await wait(delay, signal);
    answer = await read();
  }
  return answer;
}
