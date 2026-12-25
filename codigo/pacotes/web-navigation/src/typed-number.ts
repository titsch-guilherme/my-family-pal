import { uiLocale } from './site-locale.ts';

/** Thousands as Portuguese writes them: "1.500", "10.000", "1.500,5". A group never starts with zero, so "0.250" stays a decimal. */
const THOUSANDS_PT = /^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/;

/**
 * The text of a number field without its thousands separators (DEC-2011): in Portuguese a dot followed by exactly three
 * digits is a thousand, so "1.500" is read as 1500 and not as 1.5. Every other text comes back as typed; the parser of
 * the field decides on it.
 */
export function withoutThousands(text: string, locale = uiLocale()): string {
  const clean = text.trim();
  return locale === 'pt-BR' && THOUSANDS_PT.test(clean) ? clean.replaceAll('.', '') : text;
}
