// Words of the effects the operators read before confirming.

import type { Meal } from '../domain/diary.ts';

export const MEAL_NAMES: Readonly<Record<Meal, string>> = {
  breakfast: 'café da manhã',
  lunch: 'almoço',
  afternoon_snack: 'lanche da tarde',
  dinner: 'jantar',
  late_snack: 'lanche da noite',
};

/** "2026-12-09" as "09/12/2026". */
export const dayInWords = (date: string): string => date.split('-').reverse().join('/');
