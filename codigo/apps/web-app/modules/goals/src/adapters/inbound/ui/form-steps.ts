// The steps of a form in the history of the browser: "Voltar", on the screen or in the browser, goes one step back with
// what was filled, and only the first step leaves the form (RN-SAU-OBJETIVO-010, SAU-P-45).

import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

interface Entry {
  readonly step: number;
  /** The entry before it is of the step it came from. */
  readonly pushed: boolean;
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
  const [upcoming, setUpcoming] = useState<Entry>({ step: first, pushed: false });
  const entry = entries[key] ?? upcoming;
  const { step } = entry;
  useEffect(() => {
    if (!entries[key]) setEntries({ ...entries, [key]: entry });
    setUpcoming({ step, pushed: false });
  }, [key, step]);

  return {
    step,
    forward: (to: number) => {
      setUpcoming({ step: to, pushed: true });
      void navigate(`${pathname}${search}`);
    },
    /** To the step before; `to` says which one, for a form opened again in the middle, without the entries before it. */
    back: (to: number) => {
      if (entry.pushed) void navigate(-1);
      else setEntries({ ...entries, [key]: { step: to, pushed: false } });
    },
    kept: { step, entries } satisfies KeptSteps,
    restore: (kept: KeptSteps) => setEntries({ ...kept.entries, [key]: kept.entries[key] ?? { step: kept.step, pushed: false } }),
  };
}
