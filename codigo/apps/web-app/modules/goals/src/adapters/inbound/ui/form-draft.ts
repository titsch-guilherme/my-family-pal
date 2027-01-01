// What was filled in the forms of Saúde (new goal, edit goal, new assessment) stays while the person visits another
// destination (RF-APP-NAV-003, RN-APP-NAV-004). The lists and histories forget it when they show, as a native back would,
// and so does the save. In memory only, and only for what `key` names (who typed it, and for whom).

import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useEffect, useState } from 'react';
import { shownUnit } from './format.ts';

interface Kept {
  readonly key: string;
  readonly kg: string;
  readonly cm: string;
  readonly state: unknown;
}
const drafts = new Map<string, Kept>();

export const forgetFormDrafts = (): void => drafts.clear();
onFamilyForgotten(forgetFormDrafts);

/** For the screens that end a form left open: the ones its "back" goes to. */
export const useFormsOver = (): void => useEffect(forgetFormDrafts, []);

/**
 * Keeps `state` of the form while it is on the screen and gives it back to `restore` when the form opens again with the
 * same `key` (null: not ready yet, or nothing to keep). The units may have changed meanwhile: `changed` tells whether a
 * number kept in that unit was typed in another, as in `useUnitsChange`. Returns what forgets it, for after the save.
 */
export function useFormDraft<T>(form: string, key: string | null, state: T, restore: (state: T, changed: (unit: string) => boolean) => void): () => void {
  const [opened, setOpened] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const kg = shownUnit('kg');
  const cm = shownUnit('cm');
  useEffect(() => {
    if (key === null || over) return;
    if (opened === key) return void drafts.set(form, { key, kg, cm, state });
    const kept = drafts.get(form);
    if (kept?.key === key) restore(kept.state as T, (unit) => (unit === 'kg' && kg !== kept.kg) || (unit === 'cm' && cm !== kept.cm));
    setOpened(key);
  });
  return () => {
    setOver(true);
    drafts.delete(form);
  };
}
