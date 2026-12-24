// The instant of the last use in localStorage, so a tab in the background does not end a session in use in another one.
// Only a timestamp: no token, no personal data.
import type { ActivityLog } from '../../domain/activity-log.ts';

const KEY = 'mfp.admin.last-activity';

export function createBrowserActivityLog(storage: () => Storage = () => globalThis.localStorage): ActivityLog {
  // Storage blocked by the browser: each tab then counts on its own.
  let own: number | null = null;
  const attempt = <T>(use: (store: Storage) => T, otherwise: T): T => {
    try {
      return use(storage());
    } catch {
      return otherwise;
    }
  };
  return {
    read: () =>
      attempt((store) => {
        const at = Number(store.getItem(KEY) ?? Number.NaN);
        return Number.isFinite(at) ? at : null;
      }, own),
    write(at) {
      own = at;
      attempt((store) => store.setItem(KEY, String(at)), undefined);
    },
    clear() {
      own = null;
      attempt((store) => store.removeItem(KEY), undefined);
    },
  };
}
