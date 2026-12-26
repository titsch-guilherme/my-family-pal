import { uiLocale } from './site-locale.ts';

/**
 * Thousands as each language writes them: "1.500", "10.000" and "1.500,5" in Portuguese, "1,500" and "1,500.5" in
 * English. A number does not start its thousands with zero, so "0.500" stays a decimal.
 */
const THOUSANDS = {
  'pt-BR': { pattern: /^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/, separator: '.' },
  'en-US': { pattern: /^[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/, separator: ',' },
} as const;

/**
 * The text of a number field without its thousands separators (DEC-2011): the separator of the language followed by
 * exactly three digits is a thousand, so "1.500" typed in Portuguese is read as 1500 and not as 1.5. Every other text
 * comes back as typed; the parser of the field decides on it.
 */
export function withoutThousands(text: string, locale = uiLocale()): string {
  const clean = text.trim();
  const { pattern, separator } = THOUSANDS[locale];
  return pattern.test(clean) ? clean.replaceAll(separator, '') : text;
}
