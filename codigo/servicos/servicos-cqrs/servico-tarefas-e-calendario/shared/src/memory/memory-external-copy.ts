import { copyRanges, externalId, placeOf, type CopyRef, type CopyStatus, type ExternalCopy, type ExternalEvent, type SyncState } from '../connections.ts';

const keyOf = ({ familyId, calendarId }: CopyRef): string => `${familyId}|${calendarId}`;

/** In-memory copy of the connected calendars (tests and the `memory` local profile). */
export class MemoryExternalCopy implements ExternalCopy {
  readonly #copies = new Map<string, Map<string, { readonly event: ExternalEvent; readonly digest: string }>>();
  readonly #states = new Map<string, { readonly ref: CopyRef; readonly state: SyncState }>();

  #copy(ref: CopyRef) {
    const copy = this.#copies.get(keyOf(ref)) ?? new Map<string, { event: ExternalEvent; digest: string }>();
    this.#copies.set(keyOf(ref), copy);
    return copy;
  }

  statuses(familyId: string): Promise<CopyStatus[]> {
    return Promise.resolve([...this.#states.values()].filter(({ ref }) => ref.familyId === familyId).map(({ state }) => state));
  }

  events(familyId: string, calendarId: string, from: string, to: string): Promise<ExternalEvent[]> {
    const ranges = copyRanges(from, to);
    const found = [...this.#copy({ familyId, calendarId })].filter(([sk]) => ranges.some(([low, high]) => sk >= low && sk <= high));
    return Promise.resolve(found.map(([, { event }]) => event));
  }

  event(familyId: string, eventId: string): Promise<ExternalEvent | undefined> {
    const place = placeOf(eventId);
    return Promise.resolve(place && this.#copy({ familyId, calendarId: place.calendarId }).get(place.sk)?.event);
  }

  state(ref: CopyRef): Promise<SyncState | undefined> {
    return Promise.resolve(this.#states.get(keyOf(ref))?.state);
  }

  putState(ref: CopyRef, state: SyncState): Promise<void> {
    this.#states.set(keyOf(ref), { ref, state });
    return Promise.resolve();
  }

  digests(ref: CopyRef): Promise<Map<string, string>> {
    return Promise.resolve(new Map([...this.#copy(ref)].map(([sk, { digest }]) => [sk, digest])));
  }

  write(ref: CopyRef, puts: Parameters<ExternalCopy['write']>[1], deletes: ReadonlyArray<string>): Promise<void> {
    const copy = this.#copy(ref);
    for (const { sk, event, digest } of puts) copy.set(sk, { event: { ...event, id: externalId(ref.calendarId, sk) }, digest });
    for (const sk of deletes) copy.delete(sk);
    return Promise.resolve();
  }

  forget(ref: CopyRef): Promise<void> {
    this.#copies.delete(keyOf(ref));
    this.#states.delete(keyOf(ref));
    return Promise.resolve();
  }

  due(now: Date): Promise<CopyRef[]> {
    return Promise.resolve([...this.#states.values()].filter(({ state }) => state.nextAt <= now.toISOString()).map(({ ref }) => ref));
  }
}
