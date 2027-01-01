import type { ModuleId } from '@mfp/web-navigation';
import { t } from '../texts.ts';

/** Names used by the shell when the remote has not loaded yet (or failed), from the text catalog (nav.*). */
const LABELS: Readonly<Record<ModuleId, () => string>> = {
  account: () => t.nav.account,
  family: () => t.nav.family,
  home: () => t.nav.home,
  foods: () => t.nav.foods,
  recipes: () => t.nav.recipes,
  menu: () => t.nav.menu,
  tasks: () => t.tasks.title,
  calendar: () => t.calendar.title,
  workouts: () => t.nav.workouts,
  goals: () => t.nav.goals,
  assistant: () => t.nav.assistant,
  // Never named on screen: the tour that does not load simply does not open.
  onboarding: () => t.nav.home,
};

export const moduleLabel = (id: ModuleId): string => LABELS[id]();
