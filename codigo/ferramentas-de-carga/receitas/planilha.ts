// Reads the cells of an .xlsx workbook with Node alone (a zip of XML files), so the load tool needs no dependency.
// It covers what the recipe spreadsheet uses: shared or inline strings and numbers, one entry per non-empty row.
import { inflateRawSync } from 'node:zlib';

export type Row = Readonly<Record<string, string>>;

export interface Sheet {
  readonly name: string;
  readonly rows: ReadonlyArray<Row>;
}

const END_OF_DIRECTORY = 0x06054b50;
const DIRECTORY_ENTRY = 0x02014b50;

/** Files of a zip, read from its central directory (stored or deflated entries). */
export function unzip(zip: Buffer): Map<string, Buffer> {
  let end = zip.length - 22;
  while (end >= 0 && zip.readUInt32LE(end) !== END_OF_DIRECTORY) end--;
  if (end < 0) throw new Error('not a zip file');
  const files = new Map<string, Buffer>();
  let at = zip.readUInt32LE(end + 16);
  for (let left = zip.readUInt16LE(end + 10); left > 0; left--) {
    if (zip.readUInt32LE(at) !== DIRECTORY_ENTRY) throw new Error('damaged zip directory');
    const method = zip.readUInt16LE(at + 10);
    const size = zip.readUInt32LE(at + 20);
    const nameLength = zip.readUInt16LE(at + 28);
    const local = zip.readUInt32LE(at + 42);
    const name = zip.toString('utf8', at + 46, at + 46 + nameLength);
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const data = zip.subarray(start, start + size);
    if (method !== 0 && method !== 8) throw new Error(`${name}: unsupported zip method ${method}`);
    files.set(name, method === 0 ? data : inflateRawSync(data));
    at += 46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  return files;
}

const ENTITIES: Readonly<Record<string, string>> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

const decode = (text: string): string =>
  text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, e: string) => {
    if (e.startsWith('#')) return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? Number.parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e] ?? whole;
  });

const textOf = (xml: string): string => [...xml.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)].map((m) => decode(m[1] ?? '')).join('');

const attribute = (tag: string, name: string): string | undefined => new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(tag)?.[1];

export function readWorkbook(file: Buffer): Sheet[] {
  const files = unzip(file);
  const xml = (path: string): string => {
    const data = files.get(path);
    if (!data) throw new Error(`the workbook has no ${path}`);
    return data.toString('utf8');
  };
  const shared = files.has('xl/sharedStrings.xml') ? [...xml('xl/sharedStrings.xml').matchAll(/<si>(.*?)<\/si>/gs)].map((m) => textOf(m[1] ?? '')) : [];
  const targets = new Map(
    [...xml('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\s([^>]*)>/g)].map((m) => [attribute(m[1] ?? '', 'Id'), (attribute(m[1] ?? '', 'Target') ?? '').replace(/^\/?(xl\/)?/, 'xl/')]),
  );
  return [...xml('xl/workbook.xml').matchAll(/<sheet\s([^>]*)>/g)].map((m) => {
    const tag = m[1] ?? '';
    const path = targets.get(attribute(tag, 'r:id'));
    if (!path) throw new Error(`the workbook does not say where the sheet ${attribute(tag, 'name')} is`);
    const rows: Row[] = [];
    for (const row of xml(path).matchAll(/<row\b[^>]*>(.*?)<\/row>/gs)) {
      const cells: Record<string, string> = {};
      for (const c of (row[1] ?? '').matchAll(/<c\s([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
        const raw = /<v>([^<]*)<\/v>/.exec(c[2] ?? '')?.[1];
        const value = raw === undefined ? textOf(c[2] ?? '') : attribute(c[1] ?? '', 't') === 's' ? (shared[Number(raw)] ?? '') : decode(raw);
        const column = (attribute(c[1] ?? '', 'r') ?? '').replace(/\d+$/, '');
        if (value.trim() !== '') cells[column] = value.trim();
      }
      if (Object.keys(cells).length > 0) rows.push(cells);
    }
    return { name: decode(attribute(tag, 'name') ?? ''), rows };
  });
}
