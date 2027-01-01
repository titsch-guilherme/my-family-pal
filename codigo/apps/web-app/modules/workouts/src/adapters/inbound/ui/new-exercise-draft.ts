// What was filled in "Novo exercício" stays while the person visits another destination (RF-APP-NAV-003,
// RN-APP-NAV-004). The library forgets it when it shows, as a native back would, and so does the save. In memory only,
// and only for the member who typed it and for the exercise it was started from ("Duplicar"), if any.

import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import type { Equipment, Muscle } from '../../../domain/workouts.ts';

export interface NewExerciseDraft {
  readonly name: string;
  readonly primary: ReadonlyArray<Muscle>;
  readonly equipment: Equipment;
  /** How it is logged; null until the person picks it. */
  readonly log: string | null;
}

let kept: { readonly by: string; readonly from: string | null; readonly draft: NewExerciseDraft } | null = null;

export const loadNewExerciseDraft = (by: string, from: string | null): NewExerciseDraft | null => (kept?.by === by && kept.from === from ? kept.draft : null);

export function keepNewExerciseDraft(by: string, from: string | null, draft: NewExerciseDraft): void {
  kept = { by, from, draft };
}

export function forgetNewExerciseDraft(): void {
  kept = null;
}
onFamilyForgotten(forgetNewExerciseDraft);
