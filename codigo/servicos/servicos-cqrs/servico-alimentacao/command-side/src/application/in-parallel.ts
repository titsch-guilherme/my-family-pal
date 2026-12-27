/** What one partition of the table takes without slowing the searches: 1,000 writes a second. */
const WORKERS = 10;

export const inParallel = async <T>(items: ReadonlyArray<T>, work: (item: T) => Promise<void>): Promise<void> => {
  const pending = [...items];
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      for (let item = pending.shift(); item !== undefined; item = pending.shift()) await work(item);
    }),
  );
};
