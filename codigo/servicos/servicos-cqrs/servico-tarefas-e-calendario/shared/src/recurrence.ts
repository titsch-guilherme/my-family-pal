// Dates of a repetition (a subset of RFC 5545, ADR-0087). Every date has a position, found by arithmetic: a daily task
// created years ago costs the same as one created today.
import { addDays, addMonths, daysBetween, mondayOf, weekdayIndex, weekdayInMonth } from './dates.ts';
import type { Delay, ScheduledRecurrence } from './model.ts';

export interface Cycle {
  /** Position in the series, from 0: whose turn it is in a rotation. */
  readonly index: number;
  readonly date: string;
}

/** The nth date of the rule counted from the period of `start`; the first ones may come before `start`. */
const rawDate = (rule: ScheduledRecurrence, start: string, n: number): string => {
  switch (rule.frequency) {
    case 'daily':
      return addDays(start, n * rule.interval);
    case 'weekly': {
      const days = rule.weekdays.map(weekdayIndex).sort((a, b) => a - b);
      const week = Math.floor(n / days.length) * rule.interval;
      return addDays(mondayOf(start), week * 7 + (days[n % days.length] as number));
    }
    case 'monthly':
      return 'week' in rule ? weekdayInMonth(start, n * rule.interval, rule.week, rule.weekday) : addMonths(start, n * rule.interval, rule.monthDay);
    case 'yearly':
      return addMonths(start, n * rule.interval * 12);
  }
};

/** More positions than a rule can have in so many days: past this the search would try dates after the year 9999. */
const positionsIn = (rule: ScheduledRecurrence, days: number): number => {
  switch (rule.frequency) {
    case 'daily':
      return Math.floor(days / rule.interval) + 2;
    case 'weekly':
      return (Math.floor(days / (7 * rule.interval)) + 2) * rule.weekdays.length;
    case 'monthly':
      return Math.floor(days / (28 * rule.interval)) + 2;
    case 'yearly':
      return Math.floor(days / (365 * rule.interval)) + 2;
  }
};

export class Cycles {
  readonly #rule: ScheduledRecurrence;
  readonly #start: string;
  /** Last date allowed (inclusive), or `undefined`. */
  readonly #last: string | undefined;
  readonly #skipped: number;

  /** @param endsBefore the series was cut on this date (exclusive). */
  constructor(rule: ScheduledRecurrence, start: string, endsBefore: string | null = null) {
    this.#rule = rule;
    this.#start = start;
    const cut = endsBefore ? addDays(endsBefore, -1) : undefined;
    this.#last = cut && rule.until ? (cut < rule.until ? cut : rule.until) : (cut ?? rule.until);
    let skipped = 0;
    while (rawDate(rule, start, skipped) < start) skipped += 1;
    this.#skipped = skipped;
  }

  at(index: number): Cycle | undefined {
    if (index < 0) return undefined;
    const date = rawDate(this.#rule, this.#start, index + this.#skipped);
    return this.#last !== undefined && date > this.#last ? undefined : { index, date };
  }

  /** The first date of the repetition on or after `date`. */
  from(date: string): Cycle | undefined {
    let low = 0;
    let high = positionsIn(this.#rule, Math.max(0, daysBetween(this.#start, date)));
    while (low < high) {
      const middle = (low + high) >> 1;
      if (rawDate(this.#rule, this.#start, middle + this.#skipped) < date) low = middle + 1;
      else high = middle;
    }
    return this.at(low);
  }

  /** The last date of the repetition on or before `date`. */
  upTo(date: string): Cycle | undefined {
    if (date < this.#start) return undefined;
    const limit = this.#last !== undefined && this.#last < date ? this.#last : date;
    if (limit < this.#start) return undefined;
    let low = 0;
    let high = positionsIn(this.#rule, daysBetween(this.#start, limit));
    while (low < high) {
      const middle = (low + high) >> 1;
      if (rawDate(this.#rule, this.#start, middle + this.#skipped) <= limit) low = middle + 1;
      else high = middle;
    }
    return this.at(low - 1);
  }

  between(from: string, to: string): Cycle[] {
    const found: Cycle[] = [];
    for (let cycle = this.from(from); cycle && cycle.date <= to; cycle = this.at(cycle.index + 1)) found.push(cycle);
    return found;
  }
}

/** Date of the next one, counted from the day this one was done or skipped (RN-TAR-CHORE-011). */
export const afterDelay = (date: string, delay: Delay | null): string => {
  if (!delay) return date;
  switch (delay.unit) {
    case 'day':
      return addDays(date, delay.interval);
    case 'week':
      return addDays(date, delay.interval * 7);
    case 'month':
      return addMonths(date, delay.interval);
    case 'year':
      return addMonths(date, delay.interval * 12);
  }
};
