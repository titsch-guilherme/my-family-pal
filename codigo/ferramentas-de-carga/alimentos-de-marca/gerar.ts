// Second step of the branded food load (RF-ALI-ALIMENTO-017 and -020, RN-ALI-ALIMENTO-022, ADR-0074): turns the extract of
// `extrair.ts` into the files the deploy applies. Deterministic: the same extract gives the same bytes.
//   <folder>/produtos-de-marca.jsonl.gz  the license on the first line, then one item per line, grouped by the shard of the
//                                        table and sorted by id. It is the open copy too (RN-IDF-SOBRE-009), byte by byte
//   <folder>/produtos-de-marca.index.bin.gz  the name index the query Lambda opens (`branded-index.ts`)
//   artefato/manifesto.json              version, source, license, SHA-256 and S3 key of each file: the only part in git
//   artefato/relatorio.md                what stayed out and why, and what is in
// The files are too big for git: they go to the load bucket of mfp-shared (ADR-0074 item 2), under the keys of the manifest.
//
//   node codigo/ferramentas-de-carga/alimentos-de-marca/gerar.ts --extrato <folder of extrair.ts> --saida <folder> --versao AAAA-MM-DD.N
import { createHash } from 'node:crypto';
import { createReadStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';
import { createGunzip, gzipSync } from 'node:zlib';
import { buildBrandedIndex } from '../../servicos/servicos-cqrs/servico-alimentacao/query-side/src/adapters/outbound/search/branded-index.ts';
import { readArtifact } from '../../servicos/servicos-cqrs/servico-alimentacao/query-side/src/adapters/outbound/search/base-index.ts';
import { ptTerm, searchTerm } from '../../servicos/servicos-cqrs/servico-alimentacao/query-side/src/adapters/outbound/search/terms.ts';
import { stable } from '../alimentos/gerar.ts';
import { type BrandedFood, type Mapped, type OffProduct, mapProduct } from './mapeamento.ts';

export const ITEMS_FILE = 'produtos-de-marca.jsonl.gz';
export const INDEX_FILE = 'produtos-de-marca.index.bin.gz';

/**
 * First line of the items file: where the data comes from and its license (ODbL 1.0, 4.2 and 4.3). The file the deploy
 * applies is the one offered to anyone (RN-IDF-SOBRE-009), so the copy never falls behind the catalog.
 */
export const licenseLine = (version: string) => ({
  database: 'Open Food Facts',
  source: 'https://world.openfoodfacts.org/',
  license: 'Open Database License (ODbL) 1.0',
  licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
  contentsLicense: 'Database Contents License (DbCL) 1.0',
  contentsLicenseUrl: 'https://opendatacommons.org/licenses/dbcl/1-0/',
  notice: 'Contains information from Open Food Facts, which is made available here under the Open Database License (ODbL).',
  adaptedBy: 'My Family Pal (https://my-family-pal.com)',
  adaptations: 'Products sold in the US with a valid barcode and declared calories, protein, carbohydrate and fat; values per 100 g or 100 mL, allergens, diets and category mapped to the ones of the app.',
  version,
});

/** The part of the table an item goes to: the last two digits of its id. The load applies one shard at a time. */
export const shardOf = (foodId: string): string => foodId.slice(-2);

/** Of a repeated code, the most recent product (RN-ALI-ALIMENTO-022 a). */
export function newest(a: Mapped, b: Mapped): Mapped {
  if (a.modifiedAt !== b.modifiedAt) return a.modifiedAt > b.modifiedAt ? a : b;
  return stable(a.item) <= stable(b.item) ? a : b;
}

/** Order of the search among equal matches: the most looked up in Open Food Facts, then the most complete and recent. */
export function bySearchOrder(a: Mapped, b: Mapped): number {
  const complete = (m: Mapped) => (m.item.brand ? 2 : 0) + (m.item.measures.length > 0 ? 1 : 0);
  return b.scans - a.scans || complete(b) - complete(a) || b.modifiedAt - a.modifiedAt || (a.item.foodId < b.item.foodId ? -1 : 1);
}

/** Words that start the name of a generic food, in the two languages: "Milk, whole" and "Leite, integral". */
export function genericWords(foods: ReadonlyArray<{ readonly name: string; readonly names?: { readonly 'pt-BR'?: string } | undefined }>): Set<string> {
  const first = (name: string, term: (w: string) => string | null) => name.split(',')[0]!.split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(term);
  return new Set(foods.flatMap((f) => [...first(f.name, searchTerm), ...first(f.names?.['pt-BR'] ?? '', ptTerm)]).filter((w): w is string => w !== null));
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { extrato: { type: 'string' }, saida: { type: 'string' }, versao: { type: 'string' } } });
  if (!values.extrato || !values.saida || !values.versao || !/^\d{4}-\d{2}-\d{2}\.\d+$/.test(values.versao)) throw new Error('usage: --extrato <folder> --saida <folder> --versao AAAA-MM-DD.N');
  const here = join(import.meta.dirname, 'artefato');
  mkdirSync(here, { recursive: true });
  mkdirSync(values.saida, { recursive: true });
  const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');

  const extract = JSON.parse(readFileSync(join(values.extrato, 'extrato.json'), 'utf8')) as { arquivo: string; sha256: string; produtos: number; extrato: { nome: string; sha256: string; produtos: number } };
  const extractHash = createHash('sha256');
  const file = createReadStream(join(values.extrato, extract.extrato.nome));
  file.on('data', (chunk) => extractHash.update(chunk));

  const kept = new Map<string, Mapped>();
  const reasons = new Map<string, number>();
  const count = (reason: string) => reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  let newestAt = 0;
  for await (const line of createInterface({ input: file.pipe(createGunzip()), crlfDelay: Number.POSITIVE_INFINITY })) {
    if (line === '') continue;
    const mapped = mapProduct(JSON.parse(line) as OffProduct);
    if (typeof mapped === 'string') { count(mapped); continue; }
    newestAt = Math.max(newestAt, mapped.modifiedAt);
    const same = kept.get(mapped.item.foodId);
    if (same) count('código repetido');
    kept.set(mapped.item.foodId, same ? newest(same, mapped) : mapped);
  }
  const hash = extractHash.digest('hex');
  if (hash !== extract.extrato.sha256) throw new Error(`${extract.extrato.nome}: SHA-256 ${hash} is not the one of extrato.json (${extract.extrato.sha256})`);

  const mapped = [...kept.values()].sort(bySearchOrder);
  const foods = readArtifact(readFileSync(join(import.meta.dirname, '../alimentos/artefato/alimentos-base.jsonl.gz')));
  const index = gzipSync(buildBrandedIndex(mapped.map((m) => m.item), genericWords(foods)), { level: 9 });
  const items: BrandedFood[] = mapped.map((m) => m.item);
  items.sort((a, b) => { const [x, y] = [shardOf(a.foodId) + a.foodId, shardOf(b.foodId) + b.foodId]; return x < y ? -1 : 1; });
  const jsonl = gzipSync(Buffer.concat([licenseLine(values.versao), ...items].map((i) => Buffer.from(`${stable(i)}\n`, 'utf8'))), { level: 9 });
  writeFileSync(join(values.saida, ITEMS_FILE), jsonl);
  writeFileSync(join(values.saida, INDEX_FILE), index);

  const tally = (of: (i: BrandedFood) => boolean) => items.reduce((n, i) => n + (of(i) ? 1 : 0), 0);
  const byCategory: Record<string, number> = {};
  for (const i of items) byCategory[i.category] = (byCategory[i.category] ?? 0) + 1;
  const key = (name: string) => `alimentos-de-marca/${values.versao}/${name}`;
  const manifest = {
    catalogo: 'alimentos-de-marca',
    servico: 'servico-alimentacao',
    particao: 'open-food-facts',
    versao: values.versao,
    fontes: [{ id: 'open-food-facts', arquivo: extract.arquivo, sha256: extract.sha256, licenca: 'ODbL 1.0 (Open Food Facts), conteúdo sob a DbCL 1.0', url: 'https://static.openfoodfacts.org/data/openfoodfacts-products.jsonl.gz' }],
    extrato: extract.extrato,
    arquivos: [
      { nome: ITEMS_FILE, chave: key(ITEMS_FILE), sha256: sha256(jsonl), bytes: jsonl.length, itens: items.length },
      { nome: INDEX_FILE, chave: key(INDEX_FILE), sha256: sha256(index), bytes: index.length, itens: items.length },
    ],
    copiaAberta: { nome: ITEMS_FILE, chave: key(ITEMS_FILE), licenca: 'ODbL 1.0' },
    contagem: { itens: items.length, descartados: [...reasons.values()].reduce((a, b) => a + b, 0), porCategoria: Object.fromEntries(Object.entries(byCategory).sort()) },
  };
  writeFileSync(join(here, 'manifesto.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  const rows = (entries: [string, number][]) => entries.map(([k, n]) => `| ${k} | ${n} |`);
  writeFileSync(join(here, 'relatorio.md'), [
    `# Relatório da carga alimentos-de-marca ${values.versao}`,
    '',
    `Gerado por \`codigo/ferramentas-de-carga/alimentos-de-marca/gerar.ts\` (ADR-0074, \`RN-ALI-ALIMENTO-022\`) a partir do Open Food Facts (ODbL). A fonte tem ${extract.produtos} produtos, ${extract.extrato.produtos} vendidos nos EUA; o mais recente foi editado em ${new Date(newestAt * 1000).toISOString().slice(0, 10)}. Entraram ${items.length} produtos.`,
    '',
    '## Descartados por motivo',
    '',
    '| Motivo | Produtos |',
    '|---|---|',
    ...rows([...reasons].sort(([a], [b]) => (a < b ? -1 : 1))),
    '',
    '## O que entrou',
    '',
    '| Dado | Produtos |',
    '|---|---|',
    ...rows([
      ['com marca', tally((i) => i.brand !== null)],
      ['com porção do rótulo', tally((i) => i.measures.length > 0)],
      ['com algum alérgeno declarado', tally((i) => i.allergens.length > 0)],
      ['com nome em português na fonte', tally((i) => i.names !== undefined)],
      ['líquidos', tally((i) => i.state === 'liquid')],
    ]),
    '',
    '| Categoria | Produtos |',
    '|---|---|',
    ...rows(Object.entries(byCategory).sort(([, a], [, b]) => b - a)),
    '',
    '## Regras do gerador',
    '',
    '- **Valores declarados:** o Open Food Facts completa rótulos vazios com valores estimados pelos ingredientes. Um valor estimado não conta: sem calorias e macros declarados, o produto fica fora.',
    '- **0 kcal com macros** (mais de 50 kcal pela conta 4/4/9) é rótulo em branco e conta como sem calorias.',
    '- **Código:** dígito verificador conferido. Códigos que a loja imprime para si (prefixos 02 e 20 a 29, com o peso ou o preço dentro) ficam fora, porque o mesmo código é outro produto na loja seguinte.',
    '- **Alérgenos:** os declarados e os de "pode conter". A fonte junta o trigo em "glúten", então o produto marca os dois.',
    '- **Cópia aberta:** o arquivo dos produtos traz a fonte e a licença na primeira linha e é o mesmo que qualquer pessoa pode baixar (`RN-IDF-SOBRE-009`).',
    '- **Estado:** líquido quando o rótulo mede a porção em mL.',
    '',
  ].join('\n'));
  console.log(JSON.stringify({ version: values.versao, items: items.length, itemsMb: +(jsonl.length / 1e6).toFixed(1), indexMb: +(index.length / 1e6).toFixed(1), left: Object.fromEntries(reasons) }));
}
