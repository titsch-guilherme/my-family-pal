import type { RequestQuota, UsageRepository } from '../../../ports/usage-repository.ts';

/** Local runs and tests only (ADR-0067). */
export class MemoryUsageRepository implements UsageRepository {
  readonly #requests = new Map<string, number>();
  readonly #cost = new Map<string, number>();

  takeRequest(userId: string, now: Date, quota: RequestQuota): Promise<boolean> {
    const minute = `${userId} ${now.toISOString().slice(0, 16)}`;
    const day = `${userId} ${now.toISOString().slice(0, 10)}`;
    const used = (key: string) => this.#requests.get(key) ?? 0;
    if (used(minute) >= quota.perMinute || used(day) >= quota.perDay) return Promise.resolve(false);
    for (const key of [minute, day]) this.#requests.set(key, used(key) + 1);
    return Promise.resolve(true);
  }

  familyCost(familyId: string, month: string): Promise<number> {
    return Promise.resolve(this.#cost.get(`${familyId} ${month}`) ?? 0);
  }

  addFamilyCost(familyId: string, month: string, microUsd: number): Promise<void> {
    const key = `${familyId} ${month}`;
    this.#cost.set(key, (this.#cost.get(key) ?? 0) + microUsd);
    return Promise.resolve();
  }
}
