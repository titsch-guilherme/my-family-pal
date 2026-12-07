import type { ModuleId } from '@mfp/web-navigation';

/** Nomes usados pelo shell quando o remote ainda não carregou (ou falhou). */
export const MODULE_LABELS: Readonly<Record<ModuleId, string>> = {
  account: 'Conta',
  family: 'Família',
  home: 'Início',
  foods: 'Alimentos',
  recipes: 'Receitas',
  menu: 'Cardápio',
  workouts: 'Treinos',
  goals: 'Objetivos',
  assistant: 'Assistente',
};
