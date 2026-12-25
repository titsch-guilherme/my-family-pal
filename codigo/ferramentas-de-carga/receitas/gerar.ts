// Generator of the base recipe catalog artifact (RF-ALI-RECEITA-011, ADR-0074 items 1 and 8). Reads the recipe
// spreadsheet, which stays outside the repository (DEC-521), and the base food catalog already generated, and writes,
// deterministically:
//   artefato/catalogo-base-de-receitas.jsonl  one recipe per line, sorted by recipeId
//   artefato/manifesto.json                   catalog id, artifact version, sources, counts, hashes
//   artefato/relatorio.md                     the list for review, what was left out and the calories of each serving
// It runs on the machine of whoever prepares the load, never in the pipeline.
//
//   node codigo/ferramentas-de-carga/receitas/gerar.ts --planilha <file.xlsx> --versao 2026-12-24.1
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { gunzipSync } from 'node:zlib';
import { stable } from '../alimentos/gerar.ts';
import { type CatalogFood, type Dish, type Matches, mapRecipes } from './mapeamento.ts';
import { readWorkbook } from './planilha.ts';

type Food = CatalogFood & { readonly per100: { readonly kcal: number } };

const FILE = 'catalogo-base-de-receitas.jsonl';
const sha256 = (b: Buffer | string) => createHash('sha256').update(b).digest('hex');
const json = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

const { values } = parseArgs({ options: { planilha: { type: 'string' }, versao: { type: 'string' } } });
if (!values.planilha || !values.versao || !/^\d{4}-\d{2}-\d{2}\.\d+$/.test(values.versao)) {
  throw new Error('usage: --planilha <file.xlsx> --versao AAAA-MM-DD.N');
}
const here = import.meta.dirname;
const foodsDir = join(here, '..', 'alimentos', 'artefato');
const foodsVersion = json<{ versao: string }>(join(foodsDir, 'manifesto.json')).versao;
const foods = new Map(
  gunzipSync(readFileSync(join(foodsDir, 'alimentos-base.jsonl.gz')))
    .toString('utf8')
    .split('\n')
    .filter((l) => l !== '')
    .map((l) => JSON.parse(l) as Food)
    .map((f) => [f.foodId, f] as const),
);
const matches = json<Matches>(join(here, 'pareamentos.json'));
const unknown = matches.ingredientes.filter((i) => !foods.has(i.foodId)).map((i) => i.foodId);
if (unknown.length > 0) throw new Error(`pareamentos.json: not in the base food catalog ${foodsVersion}: ${unknown.join(', ')}`);
const { pratos } = json<{ pratos: Dish[] }>(join(here, 'pratos.json'));

const spreadsheet = readFileSync(values.planilha);
const { recipes, review, omitted } = mapRecipes(readWorkbook(spreadsheet), foods, matches, pratos);
const jsonl = recipes.map((r) => `${stable(r)}\n`).join('');
const inReview = new Set(review.map((r) => r.recipe)).size;
const out = join(here, 'artefato');
writeFileSync(join(out, FILE), jsonl);
const manifest = {
  catalogo: 'catalogo-base-de-receitas',
  servico: 'servico-alimentacao',
  particao: 'CATALOG#recipes-base',
  versao: values.versao,
  fontes: [
    { id: 'planilha-do-responsavel', sha256: sha256(spreadsheet), licenca: 'Só nome genérico, rendimento e ingredientes com quantidade (DEC-521); a planilha fica fora do repositório' },
    { id: 'alimentos-base', versao: foodsVersion },
  ],
  arquivos: [{ nome: FILE, sha256: sha256(jsonl), itens: recipes.length }],
  contagem: { itens: recipes.length, paraRevisao: inReview },
};
writeFileSync(join(out, 'manifesto.json'), `${JSON.stringify(manifest, null, 2)}\n`);

const cell = (text: string) => text.replace(/\|/g, '/');
const kcalPerServing = (r: (typeof recipes)[number]) => Math.round(r.ingredients.reduce((sum, i) => sum + ((foods.get(i.foodId)?.per100.kcal ?? 0) * i.quantity) / 100, 0) / r.servings);
const report = [
  `# Relatório da carga catalogo-base-de-receitas ${values.versao}`,
  '',
  `Gerado por \`codigo/ferramentas-de-carga/receitas/gerar.ts\` (ADR-0074, RN-ALI-RECEITA-013). ${recipes.length} receitas no artefato, ${inReview} na lista para revisão.`,
  '',
  '## Lista para revisão',
  '',
  'Estas receitas não entraram. Para uma entrar, ligue o ingrediente a um alimento em `pareamentos.json` e gere uma versão nova.',
  '',
  '| Receita | O que falta |',
  '|---|---|',
  ...review.map((r) => `| ${cell(r.recipe)} | ${cell(r.reason)} |`),
  '',
  '## Receitas do artefato',
  '',
  '| Receita | Porções | Refeições | Ingredientes | kcal por porção |',
  '|---|---|---|---|---|',
  ...recipes.map((r) => `| ${r.names['pt-BR']} | ${r.servings} | ${r.meals.join(', ')} | ${r.ingredients.length} | ${kcalPerServing(r)} |`),
  '',
  '## Ingredientes deixados de fora das receitas que entraram',
  '',
  'Sem quantidade na planilha ("a gosto"), opcionais ou água.',
  '',
  '| Receita | Ingrediente e motivo |',
  '|---|---|',
  ...omitted.map((r) => `| ${cell(r.recipe)} | ${cell(r.reason)} |`),
  '',
].join('\n');
writeFileSync(join(out, 'relatorio.md'), report);
console.log(`catalogo-base-de-receitas ${values.versao}: ${recipes.length} recipes, ${inReview} for review`);
