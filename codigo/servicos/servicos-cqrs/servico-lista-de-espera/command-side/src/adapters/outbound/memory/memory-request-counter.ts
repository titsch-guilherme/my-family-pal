import type { RequestCounter } from '../../../ports/waitlist.ts';

/** In-memory request counter (tests and local runs). */
export class MemoryRequestCounter implements RequestCounter {
  readonly hits = new Map<string, number>();

  hit(key: string, windowStart: Date): Promise<number> {
    const id = `${key}#${windowStart.toISOString()}`;
    const count = (this.hits.get(id) ?? 0) + 1;
    this.hits.set(id, count);
    return Promise.resolve(count);
  }
}
