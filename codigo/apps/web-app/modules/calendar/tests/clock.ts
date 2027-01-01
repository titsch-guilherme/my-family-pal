import { instantOf } from '../src/domain/dates.ts';

/** A clock that the test moves. */
export const movingClock = (date: string, time: string) => {
  let at = new Date(instantOf(date, time));
  return {
    now: () => at,
    to: (nextDate: string, nextTime: string) => {
      at = new Date(instantOf(nextDate, nextTime));
    },
  };
};
