// The instant of the last use in localStorage, so a tab in the background does not end a session in use in another one.
// Only a timestamp, or why the session ended: no token, no personal data.
import type { ActivityLog } from '../../domain/activity-log.ts';
import type { LastUse } from '../../domain/session-policy.ts';

const KEY = 'mfp.admin.last-activity';
const IDLE = 'idle';

export function createBrowserActivityLog(storage: () => Storage = () => globalThis.localStorage): ActivityLog {
  // Storage blocked by the browser: each tab then counts on its own.
  let own: LastUse = null;
  const attempt = <T>(use: (store: Storage) => T, otherwise: T): T => {
    try {
      return use(storage());
    } catch {
      return otherwise;
    }
  };
  return {
    read: () =>
      attempt<LastUse>((store) => {
        const kept = store.getItem(KEY);
        if (kept === IDLE) return IDLE;
        const at = Number(kept ?? Number.NaN);
        return Number.isFinite(at) ? at : null;
      }, own),
    write(at) {
      own = at;
      attempt((store) => store.setItem(KEY, String(at)), undefined);
    },
    end(reason) {
      own = reason === 'idle' ? IDLE : null;
      attempt((store) => (reason === 'idle' ? store.setItem(KEY, IDLE) : store.removeItem(KEY)), undefined);
    },
    onEndedElsewhere(listener) {
      // The browser sends `storage` only to the other tabs; `key` is null when the whole storage was cleared.
      const onStorage = (event: StorageEvent) => {
        if (event.key === null || (event.key === KEY && event.newValue === null)) listener('signed-out');
        else if (event.key === KEY && event.newValue === IDLE) listener('idle');
      };
      globalThis.addEventListener('storage', onStorage);
      return () => globalThis.removeEventListener('storage', onStorage);
    },
  };
}
