// Leaving a form with something changed and not saved asks first, on the screen's "Voltar" and on the browser's (or the
// device's) back (RN-SAU-OBJETIVO-012, SAU-P-58). Visiting another destination does not ask: the draft is kept.

import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

/**
 * The browser's back cannot be held, so the form gets a second entry in the history once something changes: going back
 * only takes that entry, which is put again while the question is open. `busy` holds the back without asking.
 */
export function useLeaveQuestion(changed: boolean, busy: boolean) {
  const { key, pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const held = (state as { readonly held?: boolean } | null)?.held === true;
  const wasHeld = useRef(false);
  useEffect(() => {
    if (held) {
      wasHeld.current = true;
      return;
    }
    const wentBack = wasHeld.current;
    wasHeld.current = false;
    if (changed || busy) {
      if (wentBack && !busy) setAsking(true);
      void navigate(`${pathname}${search}`, { state: { held: true } });
    } else if (wentBack) void navigate(-1);
  }, [key, held, changed, busy]);
  return {
    asking,
    /** "Voltar" on the screen; null when it can leave at once. */
    ask: changed || busy ? () => setAsking(!busy) : null,
    keep: () => setAsking(false),
  };
}
