import type { Locale } from '../../../domain/message-request.ts';
import { numberLabel } from './labels.ts';
import type { Read } from './reads.ts';

/** The units the person chose for what they read. */
export interface Units {
  readonly bodyWeight: 'kg' | 'lb';
  readonly bodyMeasures: 'cm' | 'in';
  readonly trainingLoad: 'kg' | 'lb';
}

/** Without a choice they follow the language, as in the apps. */
const DEFAULTS: Readonly<Record<Locale, Units>> = {
  'pt-BR': { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'kg' },
  'en-US': { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb' },
};

/** The services keep SI. */
const IN_SI = { lb: 0.45359237, in: 2.54 } as const;

export const unitsOf = async (read: Read, locale: Locale): Promise<Units> => (await read<{ units?: { value: Units | null } }>('family', 'GetMyPreferences')).units?.value ?? DEFAULTS[locale];

export const rounded = (value: number): number => Math.round(value * 100) / 100;

/** A value kept in SI, as the screens show it in `unit`: up to two decimals, or one in pounds and inches. */
export const shownIn = (value: number, unit: string): number => {
  if (unit === 'lb' || unit === 'in') return Math.round((value / IN_SI[unit]) * 10) / 10;
  return rounded(value);
};

export const withUnit = (shown: number, unit: string, locale: Locale): string => `${numberLabel(shown, locale)}${unit === '%' ? '' : ' '}${unit}`;
