/** A spreadsheet runs a cell that starts like a formula, and the reason is free text: those cells are kept as text. */
const FORMULA = /^[=+\-@\t\r]/;

const cell = (value: string): string => {
  const safe = FORMULA.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** RFC 4180, with the byte order mark that makes spreadsheets read the accents. */
export const toCsv = (rows: ReadonlyArray<ReadonlyArray<string>>): string => `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`;
