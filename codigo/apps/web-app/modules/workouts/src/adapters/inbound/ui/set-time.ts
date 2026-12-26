// The time of a set as it is shown and typed (RN-SAU-EXECUCAO-017): "45 s" below 1 min, "1:30", and "1:05:00" from 1 h.

import { MAX_SET_SECONDS } from '../../../domain/session-timer.ts';
import { t } from './texts.ts';

/** "0:18", "12:46", "1:05:00": the digits of a clock. */
export function clockDigits(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export const setTime = (seconds: number): string => (seconds < 60 ? t.session.seconds(seconds) : clockDigits(seconds));

/** Seconds of a typed time: "45", "45 s", "1:30" or "1:05:00"; null when it is not one from 1 s to 6 h. */
export function parseSetTime(text: string): number | null {
  const parts = /^(?:(?:(\d):)?(\d{1,3}):)?(\d{1,5})$/.exec(text.trim().replace(/\s*s$/i, ''));
  if (!parts) return null;
  const [hours, minutes, seconds] = [Number(parts[1] ?? 0), Number(parts[2] ?? 0), Number(parts[3])];
  // With a colon each part stays below 60 ("1:75" is a slip); without hours the minutes may go past it ("90:00").
  if ((parts[2] !== undefined && (seconds > 59 || parts[3]!.length !== 2)) || (parts[1] !== undefined && minutes > 59)) return null;
  const total = hours * 3600 + minutes * 60 + seconds;
  return total >= 1 && total <= MAX_SET_SECONDS ? total : null;
}
