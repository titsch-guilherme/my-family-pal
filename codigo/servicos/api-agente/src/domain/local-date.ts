/** What "today" is for the person (YYYY-MM-DD). */
export const localDate = (now: Date, timeZone: string): string => new Intl.DateTimeFormat('en-CA', { timeZone, dateStyle: 'short' }).format(now);

/** Local time (HH:MM). */
export const localTime = (now: Date, timeZone: string): string => new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).format(now);

/** The instant of a local date and time. In the hour that a change of clock repeats, the first or the second one. */
export const instantOf = (date: string, time: string, timeZone: string): Date => {
  const wanted = Date.parse(`${date}T${time}:00Z`);
  const shownAt = (at: number): number => Date.parse(`${localDate(new Date(at), timeZone)}T${localTime(new Date(at), timeZone)}:00Z`);
  const near = wanted - (shownAt(wanted) - wanted);
  // Near a change of clock, the offset of that instant is another one.
  return new Date(near - (shownAt(near) - wanted));
};

export const dayBefore = (date: string): string => new Date(Date.parse(`${date}T00:00:00Z`) - 24 * 60 * 60_000).toISOString().slice(0, 10);
