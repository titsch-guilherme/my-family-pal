// The record of this browser (ADR-0091 item 3): `localStorage`, key `mfp.onboarding.seen`, with the version of the format
// and nothing about the person. Signing out does not clear it (RN-ONB-REGISTRO-003).

import { mergeSeen, type Seen } from './tour.ts';

export const SEEN_KEY = 'mfp.onboarding.seen';
const FORMAT_VERSION = 1;

export interface SeenStore {
  read(): Seen;
  /** Adds to the record; a revision already recorded never goes down. */
  record(change: Seen): void;
}

export type SeenStorage = Pick<Storage, 'getItem' | 'setItem'>;

function parse(raw: string | null): Seen {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw) as { version?: unknown; seen?: unknown } | null;
    if (value?.version !== FORMAT_VERSION || typeof value.seen !== 'object' || value.seen === null) return {};
    return Object.fromEntries(Object.entries(value.seen).filter(([, revision]) => Number.isInteger(revision) && revision >= 0));
  } catch {
    return {};
  }
}

/** `storage` is read on each call: a browser that blocks it throws on the property itself. */
export function createSeenStore(storage: () => SeenStorage | undefined): SeenStore {
  // What could not be written still counts in this tab (RF-ONB-REGISTRO-001 C05).
  let unsaved: Seen = {};
  const saved = (): Seen => {
    try {
      return parse(storage()?.getItem(SEEN_KEY) ?? null);
    } catch {
      return {};
    }
  };
  return {
    read: () => mergeSeen(saved(), unsaved),
    record(change) {
      if (Object.keys(change).length === 0) return;
      const seen = mergeSeen(mergeSeen(saved(), unsaved), change);
      try {
        const target = storage();
        if (!target) throw new Error('no storage');
        target.setItem(SEEN_KEY, JSON.stringify({ version: FORMAT_VERSION, seen }));
        unsaved = {};
      } catch {
        unsaved = seen;
      }
    },
  };
}

/** One per page: the shell and the remote share this package, so what did not fit in the storage is known to both. */
export const browserSeenStore: SeenStore = createSeenStore(() => globalThis.localStorage);
