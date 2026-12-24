// Generator of the base food catalog artifact (RF-ALI-ALIMENTO-017, ADR-0074 item 1). Reads fixed releases of the
// USDA FoodData Central (Foundation and SR Legacy, JSON) and writes, deterministically:
//   artefato/alimentos-base.jsonl.gz  one item per line, sorted by foodId (gzip without timestamp)
//   artefato/manifesto.json           catalog id, artifact version, sources (version, license, SHA-256), counts, hashes
//   artefato/relatorio.md             what was left out and why, and the heuristics used
// The pt-BR name of each item (ADR-0075 option D) comes from machine translation (Apple's on-device Translation,
// `../exercicios/traduzir.swift`), cached in traducoes.pt-BR.json so the output is deterministic, and is marked
// `translation: machine` until someone reviews it (same path as the exercises, PQ-355). The whole name is translated:
// the commas of the USDA names give the translator context ("Oil, olive" -> "Óleo, azeite"), and part by part it lost it.
// It runs on the machine of whoever prepares the load, never in the pipeline. The zips are downloaded by hand from
// https://fdc.nal.usda.gov/download-datasets into a folder of their own and checked against the SHA-256 below.
//
//   node codigo/ferramentas-de-carga/alimentos/gerar.ts --fontes <folder with the zips unzipped> --versao 2026-12-14.1
//   node codigo/ferramentas-de-carga/alimentos/gerar.ts --do-artefato --versao 2026-12-17.1   (the items of the current
//     artifact, without the sources: only the pt-BR names are redone from the cache)
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { gunzipSync, gzipSync } from 'node:zlib';
import { type BaseFood, type Discard, isDiscard, mapFood, tidy } from './mapeamento.ts';

export const SOURCES = [
  {
    id: 'usda-foundation',
    file: 'FoodData_Central_foundation_food_json_2026-10-29.json',
    zip: 'FoodData_Central_foundation_food_json_2026-10-29.zip',
    zipSha256: 'dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579',
    key: 'FoundationFoods',
    version: '2026-10-29',
  },
  {
    id: 'usda-sr-legacy',
    file: 'FoodData_Central_sr_legacy_food_json_2018-04.json',
    zip: 'FoodData_Central_sr_legacy_food_json_2018-04.zip',
    zipSha256: '0fe8ae486a2c8eb42cb96413f058deb51863a46c8fb8eeb4b1fb45006dd338ef',
    key: 'SRLegacyFoods',
    version: '2018-04',
  },
] as const;

const sha256 = (b: Buffer | string) => createHash('sha256').update(b).digest('hex');

/** Stable JSON: keys in a fixed order, so the same item always has the same bytes and the same hash. */
export function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stable((value as Record<string, unknown>)[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** A catalog item with its pt-BR name (ADR-0075 option D); the en-US name is `name`, as in the USDA. */
export type TranslatedFood = BaseFood & { readonly names: { readonly 'pt-BR': string }; readonly translation: 'machine' };

/** Adds the pt-BR name of each item from the cache, translating on the device only what is not cached yet. */
export function withPortugueseNames(items: ReadonlyArray<BaseFood>, here: string): TranslatedFood[] {
  const cachePath = join(here, 'traducoes.pt-BR.json');
  const cache = existsSync(cachePath) ? (JSON.parse(readFileSync(cachePath, 'utf8')) as Record<string, string>) : {};
  const missing = [...new Set(items.map((i) => i.name))].filter((t) => cache[t] === undefined);
  if (missing.length > 0) {
    const bin = join(tmpdir(), 'mfp-traduzir');
    execFileSync('swiftc', ['-parse-as-library', '-O', join(here, '../exercicios/traduzir.swift'), '-o', bin], { stdio: 'inherit' });
    const out = execFileSync(bin, [], { input: JSON.stringify(missing), maxBuffer: 64 * 1024 * 1024 });
    Object.assign(cache, JSON.parse(out.toString('utf8')) as Record<string, string>);
    const sorted = Object.fromEntries(Object.entries(cache).sort(([a], [b]) => (a < b ? -1 : 1)));
    writeFileSync(cachePath, `${JSON.stringify(sorted, null, 2)}\n`);
  }
  return items.map((i) => {
    const pt = cache[i.name]?.trim();
    if (!pt) throw new Error(`no translation for: ${i.name}`);
    return { ...i, names: { 'pt-BR': pt }, translation: 'machine' };
  });
}

/** The items of the current artifact, without the fields this generator adds (to redo them). */
function fromArtifact(out: string): BaseFood[] {
  return gunzipSync(readFileSync(join(out, 'alimentos-base.jsonl.gz')))
    .toString('utf8')
    .split('\n')
    .filter((l) => l.trim() !== '')
    .map((l) => {
      const { names: _n, translation: _t, ...item } = JSON.parse(l) as TranslatedFood;
      return tidy(item as BaseFood);
    });
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { fontes: { type: 'string' }, 'do-artefato': { type: 'boolean' }, versao: { type: 'string' } } });
  if (!values.fontes === !values['do-artefato'] || !values.versao || !/^\d{4}-\d{2}-\d{2}\.\d+$/.test(values.versao)) {
    throw new Error('usage: (--fontes <folder> | --do-artefato) --versao AAAA-MM-DD.N');
  }
  const here = import.meta.dirname;
  const out = join(here, 'artefato');
  const sourced: BaseFood[] = [];
  const discards: (Discard & { source: string })[] = [];
  if (values['do-artefato']) {
    sourced.push(...fromArtifact(out));
    // Without the sources, the discards of the last run are read back from its report.
    const table = readFileSync(join(out, 'relatorio.md'), 'utf8').split('## Itens descartados')[1] ?? '';
    for (const m of table.matchAll(/^\| (usda-[a-z-]+) \| (\d+) \| (.*) \| ([^|]+) \|$/gm)) {
      discards.push({ source: m[1]!, fdcId: Number(m[2]), name: m[3]!, reason: m[4]! });
    }
  } else for (const s of SOURCES) {
    const fontes = values.fontes!;
    const zipHash = sha256(readFileSync(join(fontes, s.zip)));
    if (zipHash !== s.zipSha256) throw new Error(`${s.zip}: SHA-256 ${zipHash} is not the pinned ${s.zipSha256}`);
    const foods = (JSON.parse(readFileSync(join(fontes, s.file), 'utf8')) as Record<string, unknown[]>)[s.key] ?? [];
    for (const f of foods) {
      const r = mapFood(f as never, s.id);
      if (isDiscard(r)) discards.push({ ...r, source: s.id });
      else sourced.push(tidy(r));
    }
  }
  const items = withPortugueseNames(sourced, here);
  items.sort((a, b) => (a.foodId < b.foodId ? -1 : a.foodId > b.foodId ? 1 : 0));
  const jsonl = items.map((i) => stable(i)).join('\n') + '\n';
  const gz = gzipSync(Buffer.from(jsonl, 'utf8'), { level: 9 });
  writeFileSync(join(out, 'alimentos-base.jsonl.gz'), gz);
  const byCategory: Record<string, number> = {};
  for (const i of items) byCategory[i.category] = (byCategory[i.category] ?? 0) + 1;
  const manifest = {
    catalogo: 'alimentos-base',
    servico: 'servico-alimentacao',
    particao: 'CATALOG#base',
    versao: values.versao,
    fontes: SOURCES.map((s) => ({ id: s.id, arquivo: s.zip, versao: s.version, sha256: s.zipSha256, licenca: 'CC0 1.0 (USDA FoodData Central)', url: `https://fdc.nal.usda.gov/fdc-datasets/${s.zip}` })),
    arquivos: [{ nome: 'alimentos-base.jsonl.gz', sha256: sha256(gz), sha256Conteudo: sha256(jsonl), itens: items.length }],
    contagem: { itens: items.length, descartados: discards.length, porCategoria: Object.fromEntries(Object.entries(byCategory).sort()) },
  };
  writeFileSync(join(out, 'manifesto.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  const reasons: Record<string, number> = {};
  for (const d of discards) reasons[d.reason] = (reasons[d.reason] ?? 0) + 1;
  const report = [
    `# Relatório da carga alimentos-base ${values.versao}`,
    '',
    `Gerado por \`codigo/ferramentas-de-carga/alimentos/gerar.ts\` (ADR-0074). ${items.length} itens, ${discards.length} descartados.`,
    '',
    '## Descartados por motivo',
    '',
    '| Motivo | Itens |',
    '|---|---|',
    ...Object.entries(reasons).sort().map(([r, n]) => `| ${r} | ${n} |`),
    '',
    '## Heurísticas',
    '',
    '- **Alérgenos e dietas:** o USDA não traz alérgenos nesses conjuntos. O gerador marca por palavras do nome e pelo grupo do USDA (`allergensOf` e `notForDietsOf` em `mapeamento.ts`), errando para o lado de marcar.',
    '- **Estado:** bebidas e nomes de suco, leite, caldo e bebida são líquidos; o resto é sólido.',
    '- **Medidas:** as porções do USDA viram medidas próprias do item (grama por unidade da porção), sem a RACC.',
    '- **Nomes:** em inglês, como no USDA (mercado primário dos EUA), e em pt-BR por tradução automática do nome inteiro (Translation da Apple, no aparelho; cache em `traducoes.pt-BR.json`), revista por glossário termo a termo em 2026-12-24 (revisão do PR 315), marcada `translation: machine` até a revisão por amostra (ADR-0075, opção D). Para corrigir uma tradução, mude o cache e rode com `--do-artefato`.',
    '',
    '## Itens descartados',
    '',
    '| Fonte | fdcId | Nome | Motivo |',
    '|---|---|---|---|',
    ...discards.sort((a, b) => a.fdcId - b.fdcId).map((d) => `| ${d.source} | ${d.fdcId} | ${d.name.replace(/\|/g, '/')} | ${d.reason} |`),
    '',
  ].join('\n');
  writeFileSync(join(out, 'relatorio.md'), report);
  console.log(`alimentos-base ${values.versao}: ${items.length} items, ${discards.length} discarded, ${(gz.length / 1024 / 1024).toFixed(2)} MB gz`);
}
