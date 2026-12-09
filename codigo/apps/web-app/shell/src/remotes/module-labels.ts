import { tr } from '@mfp/web-navigation';
import type { ModuleId } from '@mfp/web-navigation';

/** Nomes usados pelo shell quando o remote ainda não carregou (ou falhou), em pt-BR e en-US. */
const LABELS: Readonly<Record<ModuleId, readonly [string, string]>> = {
  account: ['Conta', 'Account'],
  family: ['Família', 'Family'],
  home: ['Início', 'Home'],
  foods: ['Alimentos', 'Foods'],
  recipes: ['Receitas', 'Recipes'],
  menu: ['Cardápio', 'Menu'],
  workouts: ['Treinos', 'Workouts'],
  goals: ['Objetivos', 'Goals'],
  assistant: ['Assistente', 'Assistant'],
};

export const moduleLabel = (id: ModuleId): string => tr(...LABELS[id]);
