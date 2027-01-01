// The search of the diary opened for a meal of the menu (RF-ALI-CARDAPIO-021, RN-ALI-CARDAPIO-027): which meal, how many
// items still fit and the way back, all in the address, so "Código de barras" and "Cadastrar" come back to the same meal.

import { routes, uiLocale } from '@mfp/web-navigation';
import { isDate, MEALS, type Meal } from '../../../../domain/diary.ts';
import { t } from '../texts.ts';

/** RN-ALI-CARDAPIO-026: items in a meal. */
const MEAL_ITEMS_MAX = 10;
const FROM_MENU = ['date', 'meal', 'room', 'swap', 'returnTo'];

export interface MenuSearch {
  readonly date: string;
  readonly meal: Meal;
  /** How many items can still be picked. */
  readonly room: number;
  /** "Trocar": one item in the place of another. */
  readonly swap: boolean;
  readonly returnTo: string;
}

/** Null when the address is not of a meal of the menu; it only goes back to a screen of the menu. */
export function menuSearchOf(params: URLSearchParams): MenuSearch | null {
  const { date, meal, room, swap, returnTo } = Object.fromEntries(params) as Partial<Record<string, string>>;
  if (!date || !isDate(date) || !(MEALS as readonly string[]).includes(meal ?? '') || !returnTo || !/^\/menu(?:[/?]|$)/.test(returnTo)) return null;
  const fits = Math.trunc(Number(room));
  return { date, meal: meal as Meal, room: swap ? 1 : fits >= 1 && fits <= MEAL_ITEMS_MAX ? fits : MEAL_ITEMS_MAX, swap: !!swap, returnTo };
}

/** The address of the search again, from a screen it opened (`?from=menu`), or null. */
export function menuSearchFrom(params: URLSearchParams, extra: Readonly<Record<string, string>> = {}): string | null {
  const search = params.get('from') === 'menu' ? menuSearchOf(params) : null;
  if (!search) return null;
  const address = routes.foods.forMenu(search);
  const more = new URLSearchParams(extra).toString();
  return more ? `${address}&${more}` : address;
}

/** What the screens the search opens receive to come back to it. */
export const fromMenuParams = (params: URLSearchParams): Record<string, string> => ({ from: 'menu', ...Object.fromEntries(FROM_MENU.flatMap((k) => (params.get(k) ? [[k, params.get(k)!]] : []))) });

/** "Segunda, 14". */
export function menuDay(date: string): string {
  const weekday = new Intl.DateTimeFormat(uiLocale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)).replace('-feira', '');
  return t.menu.dayGroup(weekday.charAt(0).toLocaleUpperCase(uiLocale()) + weekday.slice(1), String(Number(date.slice(8))));
}
