import type { ModuleId } from '@mfp/web-navigation';
import { t } from '../texts.ts';

/** Nomes usados pelo shell quando o remote ainda não carregou (ou falhou), do catálogo de textos (nav.*). */
const LABELS: Readonly<Record<ModuleId, () => string>> = {
  account: () => t.nav.account,
  family: () => t.nav.family,
  home: () => t.nav.home,
  foods: () => t.nav.foods,
  recipes: () => t.nav.recipes,
  menu: () => t.nav.menu,
  workouts: () => t.nav.workouts,
  goals: () => t.nav.goals,
  assistant: () => t.nav.assistant,
};

export const moduleLabel = (id: ModuleId): string => LABELS[id]();
