// The steps of a form in the history of the browser: "Voltar", on the screen or in the browser, goes one step back with
// what was filled, and only the first step leaves the form (RN-SAU-OBJETIVO-010, SAU-P-45).

import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

interface Entry {
  readonly step: number;
  /** How many entries before it, one after the other, are of the steps it came through. */
  readonly depth: number;
}

/** What a draft of the form keeps, so that the entries still say their step when the person comes back to it. */
export interface KeptSteps {
  readonly step: number;
  readonly entries: Readonly<Record<string, Entry>>;
}

export function useFormSteps(first: number) {
  const { key, pathname, search } = useLocation();
  const navigate = useNavigate();
  const [entries, setEntries] = useState<KeptSteps['entries']>({});
  /** For an entry not seen yet: the step just asked for, or the one on the screen when only the person changed. */
  const [upcoming, setUpcoming] = useState<Entry>({ step: first, depth: 0 });
  const [leavingTo, setLeavingTo] = useState<string | null>(null);
  const entry = entries[key] ?? upcoming;
  const { step, depth } = entry;
  useEffect(() => {
    if (!entries[key]) setEntries({ ...entries, [key]: entry });
    setUpcoming({ step, depth: 0 });
  }, [key, step]);
  useEffect(() => {
    if (leavingTo !== null && depth === 0) void navigate(leavingTo, { replace: true });
  }, [leavingTo, depth]);

  return {
    step,
    forward: (to: number) => {
      setUpcoming({ step: to, depth: depth + 1 });
      void navigate(`${pathname}${search}`);
    },
    /** To the step before; `to` says which one, for a form opened again in the middle, without the entries before it. */
    back: (to: number) => {
      if (depth > 0) void navigate(-1);
      else setEntries({ ...entries, [key]: { step: to, depth: 0 } });
    },
    /** Out of the finished form, whose steps do not stay in the history: the back of the browser would open it empty. */
    leave: (to: string) => {
      setLeavingTo(to);
      if (depth > 0) void navigate(-depth);
    },
    kept: { step, entries } satisfies KeptSteps,
    restore: (kept: KeptSteps) => setEntries({ ...kept.entries, [key]: kept.entries[key] ?? { step: kept.step, depth: 0 } }),
  };
}
