const language = (): string => document.documentElement.lang || 'pt-BR';

export const shortDate = (at: Date): string => at.toLocaleDateString(language(), { day: '2-digit', month: '2-digit', year: 'numeric' });

export const clockTime = (at: Date): string => at.toLocaleTimeString(language(), { hour: '2-digit', minute: '2-digit' });

/** "hoje, 08:12" for today; before that only the date, or also the time with `'time'`. */
export const lastAccess = (at: Date | null, now: Date, before: 'date' | 'time' = 'date'): string => {
  if (!at) return '—';
  if (at.toDateString() !== now.toDateString()) return before === 'date' ? shortDate(at) : `${shortDate(at)}, ${clockTime(at)}`;
  const today = new Intl.RelativeTimeFormat(language(), { numeric: 'auto' }).format(0, 'day');
  return `${today}, ${clockTime(at)}`;
};
