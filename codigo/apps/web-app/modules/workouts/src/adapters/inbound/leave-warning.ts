// The browser asks before the page goes away while a change of a workout is still on its way to the service (DEC-644).
// Nothing of the session is kept in the browser (cr01 SAU-007), and the queue outlives the screen that made the change:
// the person may log a set, leave the session or open the summary, and reload. So the warning follows the queue of the
// use cases, for the whole page, and not a screen.

import { onChangesOnTheirWay } from '../../application/session-use-cases.ts';

const ask = (event: BeforeUnloadEvent) => {
  event.preventDefault();
  // Older browsers ask only when the event carries a value; they show their own text.
  event.returnValue = '';
};

let installed = false;

/** Installs the warning once per page; it stays while the page lives, as the queue does. */
export function warnBeforeLeavingWithChangesOnTheirWay(target: Pick<Window, 'addEventListener' | 'removeEventListener'> = globalThis): void {
  if (installed) return;
  installed = true;
  let asking = false;
  onChangesOnTheirWay((queued) => {
    if (queued > 0 && !asking) target.addEventListener('beforeunload', ask);
    if (queued === 0 && asking) target.removeEventListener('beforeunload', ask);
    asking = queued > 0;
  });
}
