// RN-INI-RESUMO-001: greeting by the device's local time. "Bom dia" 5:00-11:59, "Boa tarde" 12:00-17:59,
// "Boa noite" 18:00-4:59, with the first name of whoever is using the app.

import { minuteOfDay } from './calendar.ts';

export type GreetingPeriod = 'morning' | 'afternoon' | 'evening';

const MORNING = 5 * 60;
const AFTERNOON = 12 * 60;
const EVENING = 18 * 60;

export function greetingPeriod(now: Date): GreetingPeriod {
  const m = minuteOfDay(now);
  if (m >= MORNING && m < AFTERNOON) return 'morning';
  if (m >= AFTERNOON && m < EVENING) return 'afternoon';
  return 'evening';
}

/** Milliseconds until the greeting changes (the screen re-renders then, RF-INI-RESUMO-001 C06). */
export function msUntilNextGreeting(now: Date): number {
  const next = new Date(now);
  const m = minuteOfDay(now);
  const boundary = m < MORNING ? MORNING : m < AFTERNOON ? AFTERNOON : m < EVENING ? EVENING : MORNING + 24 * 60;
  next.setHours(0, 0, 0, 0);
  next.setMinutes(boundary);
  return Math.max(1000, next.getTime() - now.getTime());
}

/** First name of the display name ("Guilherme Titschkoski" → "Guilherme"). */
export const firstName = (displayName: string): string => displayName.trim().split(/\s+/)[0] ?? displayName;
