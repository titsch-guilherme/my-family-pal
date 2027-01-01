// localStorage of this browser. Without it (blocked, private window) the choices last until the page is loaded again.
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { isView } from '../../domain/calendar.ts';
import type { DeviceStore } from '../../domain/device-store.ts';
import { EVERYTHING, LAYERS, type CalendarFilter } from '../../domain/filter.ts';

const VIEW = 'mfp.calendar.view';
const FILTER = 'mfp.calendar.filter';
const RECONNECTING = 'mfp.calendar.reconnecting';
const memory = new Map<string, string>();
// What is erased from the storage as the person leaves the account or the family must not come back from here (ADR-0038).
onFamilyForgotten(() => memory.clear());

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
};
const write = (key: string, value: string) => {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    // Kept in memory for this page.
  }
};

const idsOf = (list: unknown): string[] => (Array.isArray(list) ? list.filter((id): id is string => typeof id === 'string') : []);

const readFilter = (): CalendarFilter => {
  try {
    const { hiddenMemberIds, hiddenCalendarIds, layers } = JSON.parse(read(FILTER) ?? '{}') as { readonly [K in keyof CalendarFilter]?: unknown };
    return {
      hiddenMemberIds: idsOf(hiddenMemberIds),
      hiddenCalendarIds: idsOf(hiddenCalendarIds),
      layers: Array.isArray(layers) ? LAYERS.filter((layer) => layers.includes(layer)) : [],
    };
  } catch {
    // Not what this version writes: back to how it starts.
    return EVERYTHING;
  }
};

export const browserDeviceStore: DeviceStore = {
  view: () => {
    const view = read(VIEW);
    return isView(view) ? view : null;
  },
  setView: (view) => write(VIEW, view),
  filter: readFilter,
  setFilter: (filter) => write(FILTER, JSON.stringify(filter)),
  // In this tab only, because the page is loaded again on the way back from Google.
  reconnecting: () => {
    try {
      return sessionStorage.getItem(RECONNECTING) || null;
    } catch {
      return null;
    }
  },
  setReconnecting: (connectionId) => {
    try {
      sessionStorage.setItem(RECONNECTING, connectionId ?? '');
    } catch {
      // Without it, trying again connects as a new account.
    }
  },
};
