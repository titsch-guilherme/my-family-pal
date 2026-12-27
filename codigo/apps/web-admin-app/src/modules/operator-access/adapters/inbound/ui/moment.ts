const RECENT_MS = 5 * 60_000;

/** The date and time, for the middle of a sentence, where "hoje" does not fit. */
export const dateTimeText = (at: Date): string => {
  const language = document.documentElement.lang || 'pt-BR';
  return `${at.toLocaleDateString(language)}, ${at.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' })}`;
};

/** `now` for the last minutes, "hoje, 11:14" for today and the date for the rest, in the UI language. */
export const momentText = (at: Date | null, now: Date, recent?: string): string => {
  if (!at) return '—';
  if (recent !== undefined && Math.abs(now.getTime() - at.getTime()) < RECENT_MS) return recent;
  const language = document.documentElement.lang || 'pt-BR';
  const time = at.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' });
  const day = at.toDateString() === now.toDateString() ? new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(0, 'day') : at.toLocaleDateString(language);
  return `${day}, ${time}`;
};
