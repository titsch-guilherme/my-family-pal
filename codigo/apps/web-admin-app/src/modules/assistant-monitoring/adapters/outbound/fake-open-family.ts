import type { Pause } from '../../domain/controls.ts';
import type { FamilyAction } from '../../domain/family-assistant.ts';
import type { UsageSettings } from '../../domain/settings.ts';

// What the operator does in the record of a family, kept in the tab: another operator may sign in and see it. The record
// opens with the default cap and nobody paused, while the lists of the other screens already have those of their prototypes.
interface Made {
  readonly exceptions: UsageSettings['exceptions'];
  readonly pauses: readonly Pause[];
}
const KEY = 'mfp.fake.assistant-family';
const made = (): Made => {
  const kept = sessionStorage.getItem(KEY);
  if (!kept) return { exceptions: [], pauses: [] };
  const { exceptions, pauses } = JSON.parse(kept) as Made;
  return { exceptions, pauses: pauses.map((pause) => ({ ...pause, since: new Date(pause.since) })) };
};

export const exceptionsMade = (): UsageSettings['exceptions'] => made().exceptions;
export const pausesOf = (familyId: string): readonly Pause[] => made().pauses.filter((pause) => pause.familyId === familyId);

export function keepAction(action: FamilyAction): void {
  const { familyId, familyName, reason } = action;
  let { exceptions, pauses } = made();
  const about = { familyId, familyName, reason: reason.text, by: 'Rafa' };
  if (action.type === 'set-cap' || action.type === 'remove-cap') {
    exceptions = exceptions.filter((each) => each.familyId !== familyId);
    if (action.type === 'set-cap') exceptions = [...exceptions, { ...about, capUsd: action.capUsd, until: action.until }];
  } else {
    const userId = action.user?.userId ?? null;
    pauses = pauses.filter((pause) => pause.familyId !== familyId || pause.userId !== userId);
    const now = new Date();
    // The hour of the prototype.
    const since = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 20);
    if (action.type === 'pause') pauses = [...pauses, { ...about, userId, userName: action.user?.name ?? null, until: action.until, since }];
  }
  sessionStorage.setItem(KEY, JSON.stringify({ exceptions, pauses }));
}
