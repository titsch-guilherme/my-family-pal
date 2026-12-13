// The device's calendar: today's local date and the IANA time zone the health service uses to compute "today", the
// weekday and the local time of the plan (DEC-120). The only place of this module that reads the clock's date.

/** Today in the device's local calendar (YYYY-MM-DD), never the UTC date. */
export function localToday(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** IANA time zone of the device (e.g. `America/Sao_Paulo`). */
export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
