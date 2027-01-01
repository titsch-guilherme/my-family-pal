// localStorage of this browser. Without it (blocked, private window) the choices last until the page is loaded again.
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import type { DayPart } from '../../domain/board.ts';
import { FILTER_KINDS, NO_FILTER, type BoardFilter } from '../../domain/filter.ts';
import type { DeviceStore } from '../../domain/device-store.ts';
import type { TaskTimer } from '../../domain/timer.ts';

const PARTS: ReadonlyArray<string> = ['morning', 'afternoon', 'evening'] satisfies DayPart[];
const memory = new Map<string, string>();
// Before any screen listens: they read again what is left.
onFamilyForgotten(() => memory.clear());

const read = (key: string): string | null => {
  try {
    return memory.get(key) ?? localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
    // One copy only: what signing out erases from the storage must not come back from here (RN-IDF-AUTH-007).
    memory.delete(key);
  } catch {
    memory.set(key, value); // for this page
  }
};

const readFilter = (): BoardFilter => {
  try {
    const { kinds, memberIds } = JSON.parse(read('mfp.tasks.filter') ?? '{}') as { kinds?: unknown; memberIds?: unknown };
    return {
      kinds: Array.isArray(kinds) ? FILTER_KINDS.filter((k) => kinds.includes(k)) : [],
      memberIds: Array.isArray(memberIds) ? memberIds.filter((id): id is string => typeof id === 'string') : [],
    };
  } catch {
    // Not what this version writes: everything shows.
    return NO_FILTER;
  }
};

const isMs = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const isMsOrNull = (x: unknown): x is number | null => x === null || isMs(x);

const readTimer = (): TaskTimer | null => {
  try {
    const { seriesId, occurrenceKey, title, durationMs, countedMs, runningSince, told } = JSON.parse(read('mfp.tasks.timer') ?? '{}') as Partial<Record<keyof TaskTimer, unknown>>;
    if (typeof seriesId !== 'string' || typeof occurrenceKey !== 'string' || typeof title !== 'string' || !isMsOrNull(durationMs) || !isMs(countedMs) || !isMsOrNull(runningSince)) return null;
    return { seriesId, occurrenceKey, title, durationMs, countedMs, runningSince, ...(told === true ? { told } : {}) };
  } catch {
    return null;
  }
};

export const browserDeviceStore: DeviceStore = {
  hiddenParts: (memberId) => (read(`mfp.tasks.hidden.${memberId}`) ?? '').split(',').filter((p): p is DayPart => PARTS.includes(p)),
  hideParts: (memberId, parts) => write(`mfp.tasks.hidden.${memberId}`, parts.join(',')),
  filter: readFilter,
  setFilter: (filter) => write('mfp.tasks.filter', JSON.stringify(filter)),
  celebrated: (memberId) => read(`mfp.tasks.celebrated.${memberId}`),
  celebrate: (memberId, date) => write(`mfp.tasks.celebrated.${memberId}`, date),
  timer: readTimer,
  setTimer: (timer) => write('mfp.tasks.timer', JSON.stringify(timer ?? {})),
  onForgotten: onFamilyForgotten,
};
