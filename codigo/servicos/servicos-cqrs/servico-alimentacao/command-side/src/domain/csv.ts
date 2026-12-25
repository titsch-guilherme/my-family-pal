// CSV as spreadsheets write it (RFC 4180): quoted cells, `,` or `;` between them, with or without a BOM.

/** Every row is there, the blank ones too, so a row keeps the number the spreadsheet shows. @throws SyntaxError when a quoted cell is not closed. */
export function parseCsv(text: string): { readonly rows: string[][]; readonly delimiter: ',' | ';' } {
  const source = text.replace(/^\uFEFF/, '');
  const header = source.slice(0, /\r?\n/.exec(source)?.index);
  const delimiter = header.split(';').length > header.split(',').length ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const endCell = () => {
    row.push(cell);
    cell = '';
  };
  const endRow = () => {
    endCell();
    rows.push(row);
    row = [];
  };
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i]!;
    if (quoted) {
      if (char !== '"') cell += char;
      else if (source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = false;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === delimiter) endCell();
    else if (char === '\n') endRow();
    else if (char !== '\r' || source[i + 1] !== '\n') cell += char;
  }
  if (quoted) throw new SyntaxError('A quoted cell is not closed.');
  endRow();
  return { rows, delimiter };
}

/** A spreadsheet runs a cell that starts like a formula: the quote in front makes it text, and `plainText` takes it off. */
const FORMULA = /^[=+\-@\t\r]/;
const cellOf = (value: string): string => {
  const text = FORMULA.test(value) ? `'${value}` : value;
  return /[",;\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export const plainText = (cell: string): string => (cell.startsWith("'") && FORMULA.test(cell.slice(1)) ? cell.slice(1) : cell).trim();

/** With a BOM, which is how spreadsheets know it is UTF-8. */
export const toCsv = (rows: ReadonlyArray<ReadonlyArray<string>>): string => `\uFEFF${rows.map((row) => row.map(cellOf).join(',')).join('\r\n')}\r\n`;
