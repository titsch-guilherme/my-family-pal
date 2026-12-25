import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { type CatalogFood, type Dish, type Matches, mapRecipes, normalize, parseIngredients } from '../../../../../ferramentas-de-carga/receitas/mapeamento.ts';
import { type Sheet, readWorkbook } from '../../../../../ferramentas-de-carga/receitas/planilha.ts';
import { DynamoBaseCatalogLoadStore, RECIPE_PARTITION } from '../src/adapters/outbound/dynamodb/dynamo-base-catalog-load.ts';
import { applyBaseCatalog } from '../src/application/apply-base-catalog.ts';
import { readBaseCatalogArtifact, readBaseRecipesArtifact } from '../src/main/base-catalog-load.ts';

const TOOLS = new URL('../../../../../ferramentas-de-carga/', import.meta.url);
const folder = (path: string) => new URL(path, TOOLS).pathname;

const food = (foodId: string, name: string, measures: CatalogFood['measures'] = [], state: CatalogFood['state'] = 'solid'): [string, CatalogFood] => [foodId, { foodId, name, state, measures }];

const FOODS = new Map<string, CatalogFood>([
  food('usda-1', 'Beans, pinto, raw', [{ name: 'cup', baseAmount: 193 }]),
  food('usda-2', 'Oil, olive', [{ name: 'tablespoon', baseAmount: 13.5 }]),
  food('usda-3', 'Garlic, raw'),
  food('usda-4', 'Cornmeal, yellow', [{ name: 'cup', baseAmount: 157 }]),
  food('usda-5', 'Butter, salted', [{ name: 'tbsp', baseAmount: 14.2 }]),
  food('usda-6', 'Cheese, mozzarella'),
  food('usda-7', 'Milk, whole', [{ name: 'cup', baseAmount: 244 }], 'liquid'),
]);

const MATCHES: Matches = {
  semCompra: ['agua'],
  ingredientes: [
    { nomes: ['feijao-carioca'], foodId: 'usda-1' },
    { nomes: ['azeite'], foodId: 'usda-2' },
    { nomes: ['alho'], foodId: 'usda-3', medidas: { dente: 3 } },
    { nomes: ['flocao de milho'], foodId: 'usda-4' },
    { nomes: ['manteiga'], foodId: 'usda-5' },
    { nomes: ['mucarela'], foodId: 'usda-6' },
    { nomes: ['leite'], foodId: 'usda-7' },
  ],
};

const DISHES: Dish[] = [
  { id: 'feijao-caseiro', 'pt-BR': 'Feijão caseiro', 'en-US': 'Homemade beans', planilha: ['feijao caseiro'] },
  { id: 'cuscuz-de-milho', 'pt-BR': 'Cuscuz de milho com manteiga', 'en-US': 'Corn couscous with butter', planilha: ['cuscuz de milho'] },
  { id: 'tapioca-com-queijo', 'pt-BR': 'Tapioca com queijo e requeijão', 'en-US': 'Tapioca crepe with cheese', planilha: ['tapioca recheada'] },
];

const HEADER = { B: 'Pilar PF', C: 'Nome da Receita', D: 'Rendimento / Quantidade Base', F: 'Tempo Ativo Estimado', H: 'Ingredientes e Quantidades (Receita Base)', I: 'Link de Preparo' };

const catalogSheet = (...recipes: [name: string, servings: string, ingredients: string][]): Sheet => ({
  name: 'Catálogo de Receitas',
  rows: [{ B: 'Catálogo' }, HEADER, ...recipes.map(([C, D, H]) => ({ B: 'Base', C, D, F: '40 min', H, I: 'https://example.com/receita' }))],
});

const planningSheet = (...meals: [meal: string, dish: string][]): Sheet => ({
  name: 'Planejamento Mensal',
  rows: [{ B: 'Semana', C: 'Dia', D: 'Refeição', E: 'Base' }, ...meals.map(([D, E]) => ({ B: 'Semana 1', C: 'Segunda', D, E }))],
});

const BEANS: [string, string, string] = ['Feijão caseiro', '~6 a 8 porções', 'Feijão-carioca cru: 2 xícaras (chá) (~360g); Água: 6 xícaras (chá) (1,5 litro); Alho: 3 dentes picados; Azeite (ou óleo): 1½ colher (sopa); Pimenta-do-reino: a gosto'];
const COUSCOUS: [string, string, string] = ['Cuscuz de Milho com Manteiga ou Requeijão', '2 porções', '1 xícara (chá) de flocão de milho; 1 colher (sopa) de manteiga ou requeijão para servir'];
const TAPIOCA: [string, string, string] = ['Tapioca Recheada', '2 porções', 'Requeijão cremoso: 2 colheres (sopa); Queijo coalho ou muçarela ralado: 60g'];

/** The write table for one partition, as the document client sees it. */
class FakeTable {
  readonly items = new Map<string, Record<string, unknown>>();
  writes = 0;

  async send(command: unknown): Promise<unknown> {
    const { constructor, input } = command as { constructor: { name: string }; input: Record<string, never> };
    const id = (k: { PK: string; SK: string }) => `${k.PK}|${k.SK}`;
    if (constructor.name === 'GetCommand') return { Item: this.items.get(id(input['Key']!)) };
    if (constructor.name === 'QueryCommand') {
      const values = input['ExpressionAttributeValues'] as unknown as Record<string, string>;
      return { Items: [...this.items.values()].filter((i) => i['PK'] === values[':pk'] && String(i['SK']).startsWith(values[':item']!)) };
    }
    this.writes++;
    if (constructor.name === 'PutCommand') this.items.set(id(input['Item']!), input['Item']!);
    else {
      const item = this.items.get(id(input['Key']!))!;
      item['data'] = { ...(item['data'] as object), active: false };
    }
    return {};
  }

  recipe(recipeId: string) {
    return this.items.get(`CATALOG#recipes-base|RECIPE#${recipeId}`)?.['data'] as Record<string, unknown> | undefined;
  }
}

const store = (table: FakeTable) => new DynamoBaseCatalogLoadStore(table, 'write', RECIPE_PARTITION);
const recipe = (recipeId: string, servings = 4) => ({ recipeId, name: recipeId, servings, active: true });

describe('RF-ALI-RECEITA-011 Gerar o catálogo base de receitas e aplicá-lo no deploy', () => {
  it('[RF-ALI-RECEITA-011] C01 Gerar o artefato', () => {
    const { recipes, review, omitted } = mapRecipes([catalogSheet(BEANS)], FOODS, MATCHES, DISHES);
    expect(review).toEqual([]);
    // The weight the spreadsheet writes wins; otherwise the measure is converted. Nothing but these fields goes in.
    expect(recipes).toEqual([
      {
        recipeId: 'receita-feijao-caseiro',
        name: 'Homemade beans',
        names: { 'pt-BR': 'Feijão caseiro' },
        servings: 7,
        meals: ['lunch', 'dinner'],
        ingredients: [
          { foodId: 'usda-1', measureId: 'gram', quantity: 360 },
          { foodId: 'usda-3', measureId: 'gram', quantity: 9 },
          { foodId: 'usda-2', measureId: 'gram', quantity: 20.3 },
        ],
        sourceUrl: 'https://example.com/receita',
        active: true,
        origin: 'carga',
      },
    ]);
    expect(omitted.map((o) => o.reason)).toEqual([expect.stringContaining('água'), expect.stringContaining('sem quantidade')]);
  });

  it('[RF-ALI-RECEITA-011] C01 o artefato versionado só cita alimentos do catálogo base e não traz preparo, tempo nem marca', () => {
    const foods = new Set(readBaseCatalogArtifact(folder('alimentos/artefato/')).items.map((i) => i.foodId));
    const { version, items } = readBaseRecipesArtifact(folder('receitas/artefato/'));
    expect(version).toMatch(/^\d{4}-\d{2}-\d{2}\.\d+$/);
    expect(items.length).toBeGreaterThan(30);
    expect(new Set(items.map((i) => i.recipeId)).size).toBe(items.length);
    for (const i of items as unknown as Array<{ ingredients: { foodId: string; quantity: number }[]; servings: number; names: { 'pt-BR': string } }>) {
      expect(Object.keys(i).sort()).toEqual(['active', 'ingredients', 'meals', 'name', 'names', 'origin', 'recipeId', 'servings', 'sourceUrl']);
      expect(i.names['pt-BR']).not.toMatch(/panelinha|natasha/i);
      expect(i.servings).toBeGreaterThan(0);
      expect(i.ingredients.length).toBeGreaterThan(0);
      expect(new Set(i.ingredients.map((g) => g.foodId)).size).toBe(i.ingredients.length);
      for (const g of i.ingredients) {
        expect(foods).toContain(g.foodId);
        expect(g.quantity).toBeGreaterThan(0);
      }
    }
  });

  it('[RF-ALI-RECEITA-011] C01 lê as formas em que a planilha escreve um ingrediente', () => {
    const one = (text: string) => parseIngredients(text)[0];
    expect(one('⅓ de xícara (chá) de queijo parmesão')).toEqual({ name: 'queijo parmesao', amounts: [{ quantity: 1 / 3, unit: 'xicara' }], stated: null });
    expect(one('Ovos: 2 a 3 unidades')).toEqual({ name: 'ovos', amounts: [{ quantity: 2.5, unit: 'unidade' }], stated: null });
    expect(one('Bife: 400g a 500g (2 a 4 bifes)')).toMatchObject({ amounts: [{ quantity: 450, unit: 'g' }] });
    expect(one('1 colher (sopa) + ½ colher (chá) de sal')).toEqual({ name: 'sal', amounts: [{ quantity: 1, unit: 'colher-sopa' }, { quantity: 0.5, unit: 'colher-cha' }], stated: null });
    expect(one('caldo de ½ limão')).toMatchObject({ name: 'suco de limao', amounts: [{ quantity: 0.5, unit: 'unidade' }] });
    expect(one('Molho inglês: 1 colher (sopa)')).toMatchObject({ name: 'molho ingles' });
    expect(parseIngredients('Molho Caesar: 2 dentes de alho picados (1 colher chá), ⅓ xícara azeite')).toMatchObject([{ name: 'alho picados (1 colher cha)' }, { name: 'azeite' }]);
    expect(one('Jalapeño (opcional): 1 unidade')).toMatchObject({ why: 'opcional' });
    expect(normalize('Feijão  Caseiro ')).toBe('feijao caseiro');
  });

  it('[RF-ALI-RECEITA-011] C01 lê a planilha .xlsx', () => {
    const entries: [string, string][] = [
      ['xl/workbook.xml', '<workbook><sheets><sheet name="Mês 1 &amp; 2" sheetId="1" r:id="rId7"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<Relationships><Relationship Id="rId7" Target="worksheets/sheet3.xml"/></Relationships>'],
      ['xl/sharedStrings.xml', '<sst><si><t>Feijão</t></si><si><r><t xml:space="preserve">Arroz </t></r><r><t>branco</t></r></si></sst>'],
      ['xl/worksheets/sheet3.xml', '<worksheet><sheetData><row r="1"><c r="A1"/></row><row r="2"><c r="B2" t="s"><v>1</v></c><c r="C2"><v>4.5</v></c><c r="D2" t="inlineStr"><is><t>½ xícara</t></is></c></row></sheetData></worksheet>'],
    ];
    expect(readWorkbook(zip(entries))).toEqual([{ name: 'Mês 1 & 2', rows: [{ B: 'Arroz branco', C: '4.5', D: '½ xícara' }] }]);
    expect(() => readWorkbook(Buffer.from('not a spreadsheet, just some text'))).toThrow(/zip/);
  });

  it('[RF-ALI-RECEITA-011] C02 Ingrediente sem par', () => {
    const { recipes, review } = mapRecipes([catalogSheet(TAPIOCA, COUSCOUS)], FOODS, MATCHES, DISHES);
    expect(recipes.map((r) => r.recipeId)).toEqual(['receita-cuscuz-de-milho']);
    expect(review).toEqual([{ recipe: 'Tapioca com queijo e requeijão', reason: 'requeijao cremoso: sem par no catálogo base' }]);
    // A measure without a weight and a dish without a generic name are not guessed either.
    const other = mapRecipes([catalogSheet(['Feijão caseiro', '4 porções', '1 maço de alho'], ['Prato novo', '2 porções', '1 dente de alho'])], FOODS, MATCHES, DISHES);
    expect(other.recipes).toEqual([]);
    expect(other.review.map((r) => r.reason)).toEqual(['alho: sem peso para a medida maco', expect.stringContaining('sem nome genérico')]);
  });

  it('[RF-ALI-RECEITA-011] C03 Refeições pela planilha', () => {
    const planning = planningSheet(['Café da Manhã', 'Cuscuz de Milho com Manteiga ou Requeijão (1 porção)'], ['Jantar', 'Arroz branco (100g) + Feijão caseiro (1 concha)']);
    const meals = (sheets: Sheet[]) => Object.fromEntries(mapRecipes(sheets, FOODS, MATCHES, DISHES).recipes.map((r) => [r.recipeId, r.meals]));
    expect(meals([catalogSheet(BEANS, COUSCOUS), planning])).toEqual({ 'receita-cuscuz-de-milho': ['breakfast'], 'receita-feijao-caseiro': ['lunch', 'dinner'] });
    // Without planning, lunch and dinner.
    expect(meals([catalogSheet(COUSCOUS)])).toEqual({ 'receita-cuscuz-de-milho': ['lunch', 'dinner'] });
  });

  it('[RF-ALI-RECEITA-011] C04 Carga aplicada no deploy', async () => {
    const table = new FakeTable();
    const { version, items } = readBaseRecipesArtifact(folder('receitas/artefato/'));
    const first = await applyBaseCatalog(store(table), version, items, 'recipeId');
    expect(first).toMatchObject({ status: 'applied', written: items.length, deactivated: 0 });
    expect(table.recipe('receita-feijao-caseiro')).toMatchObject({ names: { 'pt-BR': 'Feijão caseiro' }, active: true });
    // Recipes do not reach the foods' partition nor the event bus (only `entity = Event` does).
    expect([...table.items.values()].every((i) => i['PK'] === 'CATALOG#recipes-base' && i['entity'] !== 'Event')).toBe(true);
    table.writes = 0;
    expect((await applyBaseCatalog(store(table), version, items, 'recipeId')).status).toBe('already-applied');
    expect(table.writes).toBe(0);
  });

  it('[RF-ALI-RECEITA-011] C05 Versão nova sem uma receita', async () => {
    const table = new FakeTable();
    const copy = { PK: 'FAMILY#f1', SK: 'RECIPE#copy', data: { name: 'Feijão da família' } };
    table.items.set('FAMILY#f1|RECIPE#copy', copy);
    await applyBaseCatalog(store(table), '2026-12-24.1', [recipe('receita-a'), recipe('receita-b')], 'recipeId');
    const report = await applyBaseCatalog(store(table), '2027-01-10.1', [recipe('receita-b', 6)], 'recipeId');
    expect(report).toMatchObject({ written: 1, unchanged: 0, deactivated: 1 });
    expect(table.recipe('receita-a')).toMatchObject({ active: false, servings: 4 });
    expect(table.recipe('receita-b')).toMatchObject({ active: true, servings: 6 });
    expect(table.items.get('FAMILY#f1|RECIPE#copy')).toEqual({ PK: 'FAMILY#f1', SK: 'RECIPE#copy', data: { name: 'Feijão da família' } });
  });

  it('[RF-ALI-RECEITA-011] C04 um artefato alterado é recusado', () => {
    const copy = mkdtempSync(join(tmpdir(), 'mfp-receitas-'));
    cpSync(folder('receitas/artefato/'), copy, { recursive: true });
    const file = join(copy, 'catalogo-base-de-receitas.jsonl');
    writeFileSync(file, readFileSync(file, 'utf8').replace('"servings":4', '"servings":5'));
    expect(() => readBaseRecipesArtifact(copy)).toThrow(/SHA-256/);
  });
});

/** A zip with deflated entries, enough for the reader (no checksums). */
function zip(entries: [string, string][]): Buffer {
  const local: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const [name, text] of entries) {
    const data = deflateRawSync(Buffer.from(text, 'utf8'));
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(8, 10);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(offset, 42);
    local.push(head, Buffer.from(name), data);
    directory.push(entry, Buffer.from(name));
    offset += 30 + name.length + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...directory, end]);
}
