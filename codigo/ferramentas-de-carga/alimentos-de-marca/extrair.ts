// First step of the branded food load (RF-ALI-ALIMENTO-017 and -020, ADR-0074 item 6): reads the full Open Food Facts
// export (JSONL, gzip) from disk and keeps, of each product sold in the US, only the fields the generator uses. The
// export has 14 GB and is replaced every day at the same address, so this extract is what makes a load reproducible:
// `gerar.ts` starts from it and records the SHA-256 of both. With `--fonte -` it reads from the standard input, so that the
// workflow never keeps the 14 GB on disk.
//
//   node codigo/ferramentas-de-carga/alimentos-de-marca/extrair.ts --fonte openfoodfacts-products.jsonl.gz --saida <folder>
//
// The JSONL is used, and not the smaller CSV, because only the JSONL says whether a nutrient was declared on the package
// or estimated by Open Food Facts from the ingredients. The product's own Portuguese name is there too.
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { once } from 'node:events';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { parseArgs } from 'node:util';
import { createGunzip, createGzip } from 'node:zlib';
import type { OffProduct } from './mapeamento.ts';

const US = Buffer.from('"en:united-states"');
const NEWLINE = 10;

/** The fields of a product the generator reads, as they are in the export. */
const FIELDS = [
  'code', 'lang', 'product_name', 'product_name_en', 'product_name_pt', 'brands', 'categories_tags', 'food_groups_tags',
  'serving_size', 'serving_quantity', 'serving_quantity_unit', 'product_quantity_unit', 'last_modified_t', 'allergens_tags', 'traces_tags',
  'ingredients_analysis_tags', 'product_type', 'unique_scans_n',
] as const;
const NUTRIENTS = [
  'energy-kcal', 'energy-kj', 'energy', 'proteins', 'carbohydrates', 'fat', 'fiber', 'sugars', 'added-sugars', 'saturated-fat', 'monounsaturated-fat',
  'polyunsaturated-fat', 'unsaturated-fat', 'trans-fat', 'cholesterol', 'sodium', 'potassium',
] as const;

type Json = Readonly<Record<string, unknown>>;

/** One product reduced to the fields above; null when it is not sold in the US. */
export function reduce(p: Json): OffProduct | null {
  if (!Array.isArray(p['countries_tags']) || !p['countries_tags'].includes('en:united-states')) return null;
  const out: Record<string, unknown> = {};
  for (const k of FIELDS) if (p[k] !== undefined && p[k] !== null && p[k] !== '') out[k] = p[k];
  const flat = p['nutriments'] as Json | undefined;
  if (flat) {
    const kept: Record<string, unknown> = {};
    for (const n of NUTRIENTS) if (flat[`${n}_100g`] !== undefined) kept[n] = flat[`${n}_100g`];
    out['nutriments'] = kept;
  }
  const set = (p['nutrition'] as Json | undefined)?.['aggregated_set'] as Json | undefined;
  if (set) {
    const nutrients = (set['nutrients'] ?? {}) as Readonly<Record<string, Json>>;
    const kept: Record<string, unknown> = {};
    for (const n of NUTRIENTS) {
      const v = nutrients[n];
      if (v) kept[n] = { value: v['value'], unit: v['unit'], source: v['source'], ...(v['modifier'] ? { modifier: v['modifier'] } : {}) };
    }
    out['nutrition'] = { preparation: set['preparation'], per: set['per'], nutrients: kept };
  }
  return out as unknown as OffProduct;
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { fonte: { type: 'string' }, saida: { type: 'string' } } });
  if (!values.fonte || !values.saida) throw new Error('usage: --fonte <openfoodfacts-products.jsonl.gz or -> --saida <folder>');
  const hash = createHash('sha256');
  const extractHash = createHash('sha256');
  const gz = createGzip({ level: 6 });
  const written = pipeline(gz, new Transform({ transform(chunk: Buffer, _e, cb) { extractHash.update(chunk); cb(null, chunk); } }), createWriteStream(join(values.saida, 'produtos-eua.jsonl.gz')));
  let total = 0;
  let kept = 0;
  let unreadable = 0;
  let rest: Buffer = Buffer.alloc(0);
  const take = async (line: Buffer) => {
    if (line.length === 0) return;
    total++;
    if (line.indexOf(US) === -1) return; // most products are not sold in the US: skip them without parsing
    let product: OffProduct | null;
    try {
      product = reduce(JSON.parse(line.toString('utf8')) as Json);
    } catch {
      unreadable++;
      return;
    }
    if (!product) return;
    kept++;
    if (!gz.write(`${JSON.stringify(product)}\n`)) await once(gz, 'drain');
  };
  const source = values.fonte === '-' ? process.stdin : createReadStream(values.fonte, { highWaterMark: 1 << 20 });
  source.on('data', (chunk) => hash.update(chunk));
  for await (const chunk of source.pipe(createGunzip({ chunkSize: 1 << 20 })) as AsyncIterable<Buffer>) {
    let data = rest.length > 0 ? Buffer.concat([rest, chunk]) : chunk;
    let end: number;
    while ((end = data.indexOf(NEWLINE)) !== -1) {
      await take(data.subarray(0, end));
      data = data.subarray(end + 1);
    }
    rest = Buffer.from(data);
  }
  await take(rest);
  gz.end();
  await written;
  const report = { arquivo: values.fonte === '-' ? 'openfoodfacts-products.jsonl.gz' : basename(values.fonte), sha256: hash.digest('hex'), produtos: total, extrato: { nome: 'produtos-eua.jsonl.gz', sha256: extractHash.digest('hex'), produtos: kept, ilegiveis: unreadable } };
  writeFileSync(join(values.saida, 'extrato.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report));
}
