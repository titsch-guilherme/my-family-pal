import type { Signal } from '../../../domain/alerts.ts';
import { monthOf } from '../../../domain/limits.ts';
import { addCuts, type CutCounts, type FamilyMonth } from '../../../domain/usage-report.ts';
import type { UsageLedger } from '../../../ports/admin/usage-ledger.ts';
import type { FamilyUse, RequestQuota, UsageRepository } from '../../../ports/usage-repository.ts';

/** Local runs and tests only (ADR-0067). */
export class MemoryUsageRepository implements UsageRepository, UsageLedger {
  readonly #requests = new Map<string, number>();
  readonly #months = new Map<string, FamilyMonth & { readonly month: string }>();
  readonly #days = new Map<string, CutCounts>();
  #signals: readonly Signal[] = [];

  takeRequest(userId: string, now: Date, quota: RequestQuota): Promise<boolean> {
    const minute = `${userId} ${now.toISOString().slice(0, 16)}`;
    const day = `${userId} ${now.toISOString().slice(0, 10)}`;
    const used = (key: string) => this.#requests.get(key) ?? 0;
    if (used(minute) >= quota.perMinute || used(day) >= quota.perDay) return Promise.resolve(false);
    for (const key of [minute, day]) this.#requests.set(key, used(key) + 1);
    return Promise.resolve(true);
  }

  familyCost(familyId: string, month: string): Promise<number> {
    return Promise.resolve(this.#months.get(`${familyId} ${month}`)?.microUsd ?? 0);
  }

  addFamilyUse({ familyId, familyName }: { readonly familyId: string; readonly familyName: string }, at: Date, { microUsd, cut }: FamilyUse): Promise<void> {
    const month = monthOf(at);
    const day = at.toISOString().slice(0, 10);
    const before = this.#months.get(`${familyId} ${month}`);
    const cuts = cut ? { [cut]: 1 } : {};
    this.#months.set(`${familyId} ${month}`, { month, familyId, familyName, microUsd: (before?.microUsd ?? 0) + microUsd, cuts: addCuts([before?.cuts ?? {}, cuts]) });
    this.#days.set(day, addCuts([this.#days.get(day) ?? {}, cuts]));
    return Promise.resolve();
  }

  addSignal(signal: Signal): Promise<void> {
    this.#signals = [...this.#signals, signal];
    return Promise.resolve();
  }

  forgetSignals(userId: string): Promise<void> {
    this.#signals = this.#signals.filter((signal) => signal.userId !== userId);
    return Promise.resolve();
  }

  signalsSince(at: string): Promise<readonly Signal[]> {
    return Promise.resolve(this.#signals.filter((signal) => signal.at >= at));
  }

  forgetFamilyName(familyId: string): Promise<void> {
    for (const [key, item] of this.#months) if (item.familyId === familyId) this.#months.set(key, { ...item, familyName: undefined });
    this.#signals = this.#signals.map((signal) => (signal.familyId === familyId ? { ...signal, familyName: familyId } : signal));
    return Promise.resolve();
  }

  families(month: string, familyId?: string): Promise<readonly FamilyMonth[]> {
    return Promise.resolve([...this.#months.values()].filter((item) => item.month === month && (familyId === undefined || item.familyId === familyId)));
  }

  cutsSince(day: string): Promise<CutCounts> {
    return Promise.resolve(addCuts([...this.#days].filter(([each]) => each >= day).map(([, cuts]) => cuts)));
  }
}
