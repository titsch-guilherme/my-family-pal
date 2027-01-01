// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { backText, clockTime, recurrenceText, shortDate } from '../src/adapters/inbound/ui/format.ts';
import type { Recurrence } from '../src/domain/task.ts';

const say = (lang: string, r: object, date: string | null = null) => {
  document.documentElement.lang = lang;
  return recurrenceText({ mode: 'scheduled', interval: 1, ...r } as Recurrence, date);
};
afterEach(() => document.documentElement.removeAttribute('lang'));

describe('How a task repeats', () => {
  it.each([
    [{ frequency: 'daily' }, 'todo dia', 'every day'],
    [{ frequency: 'daily', interval: 3 }, 'a cada 3 dias', 'every 3 days'],
    [{ frequency: 'weekly', weekdays: ['FR', 'TU'] }, 'toda terça e sexta-feira', 'every Tuesday and Friday'],
    [{ frequency: 'weekly', weekdays: ['MO', 'WE', 'SA'] }, 'toda segunda, quarta-feira e sábado', 'every Monday, Wednesday, and Saturday'],
    [{ frequency: 'weekly', weekdays: ['SA', 'SU'] }, 'todo sábado e domingo', 'every Saturday and Sunday'],
    [{ frequency: 'weekly', weekdays: ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] }, 'todo dia', 'every day'],
    [{ frequency: 'weekly', interval: 2, weekdays: ['MO'] }, 'a cada 2 semanas, segunda-feira', 'every 2 weeks, on Monday'],
    [{ frequency: 'monthly', monthDay: 10 }, 'todo mês, no dia 10', 'every month, on day 10'],
    [{ frequency: 'monthly', week: 'last', weekday: 'TU' }, 'toda última terça-feira do mês', 'every last Tuesday of the month'],
    [{ frequency: 'monthly', week: 'secondToLast', weekday: 'SU' }, 'todo penúltimo domingo do mês', 'every second to last Sunday of the month'],
    [{ frequency: 'monthly', interval: 2, week: 'last', weekday: 'TU' }, 'a cada 2 meses, na última terça-feira', 'every 2 months, on the last Tuesday'],
    [{ frequency: 'monthly', interval: 2, week: 'first', weekday: 'SA' }, 'a cada 2 meses, no primeiro sábado', 'every 2 months, on the first Saturday'],
    [{ mode: 'afterCompletion', delay: { unit: 'day', interval: 10 } }, '10 dias depois de feita', "10 days after it's done"],
    [{ mode: 'afterCompletion', delay: null }, 'depois de feita', "after it's done"],
  ])('%j', (r, pt, en) => {
    expect(say('pt-BR', r)).toBe(pt);
    expect(say('en-US', r)).toBe(en);
  });

  it('every year says the date', () => {
    expect(say('pt-BR', { frequency: 'yearly' }, '2026-12-08')).toBe('todo ano, em 8 de dezembro');
  });
});

describe('Dates and times', () => {
  it('when a skipped task comes back', () => {
    document.documentElement.lang = 'pt-BR';
    expect(backText('2026-12-09', '2026-12-08')).toBe('Volta amanhã');
    expect(backText('2026-12-12', '2026-12-08')).toBe('Volta no sábado, 12 de dez.');
    document.documentElement.lang = 'en-US';
    expect(backText('2026-12-11', '2026-12-08')).toBe('Back on Friday, Dec 11');
  });

  it('the hour as each language writes it', () => {
    const at = (h: number, m: number) => new Date(2026, 11, 8, h, m).toISOString();
    document.documentElement.lang = 'pt-BR';
    expect([clockTime(at(8, 0)), clockTime(at(18, 5)), shortDate('2026-12-08')]).toEqual(['8h', '18h05', 'ter., 8 de dez.']);
    document.documentElement.lang = 'en-US';
    expect([clockTime(at(18, 30)).replace(/\s/, ' '), shortDate('2026-12-08')]).toEqual(['6:30 PM', 'Tue, Dec 8']);
  });
});
