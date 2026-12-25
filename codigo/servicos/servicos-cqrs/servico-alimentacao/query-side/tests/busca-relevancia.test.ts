// ADR-0075: reference searches against the real load artifact. Each one names the item a person expects near the top;
// a change of the relevance rules (`RELEVANCE` in base-index.ts) that makes them worse fails here.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { BaseSearchIndex, buildIndex, nameHead, readArtifact } from '../src/adapters/outbound/search/base-index.ts';
import { searchTerm } from '../src/adapters/outbound/search/terms.ts';
import { normalize } from '../src/domain/food-view.ts';

const ARTIFACT = new URL('../../../../../ferramentas-de-carga/alimentos/artefato/alimentos-base.jsonl.gz', import.meta.url);
const none = new Set<string>();
let index: BaseSearchIndex;
let nameOf: Map<string, string>;
let groupOf: Map<string, string | null>;

beforeAll(() => {
  const items = readArtifact(readFileSync(ARTIFACT));
  nameOf = new Map(items.map((i) => [i.foodId, i.name]));
  groupOf = new Map(items.map((i) => [i.foodId, i.category]));
  index = new BaseSearchIndex(buildIndex(items).json);
});

const top = (text: string, n: number, locale?: 'pt-BR' | 'en-US') =>
  index.search({ needle: normalize(text), exclude: none, offset: 0, limit: n, locale }).ids.map((id) => nameOf.get(id)!);

describe('ADR-0075 relevância da busca do catálogo base (buscas de referência, RN-ALI-ALIMENTO-007)', () => {
  it.each([
    ['egg', /^Egg, /, 5],
    ['butter', /^Butter, (salted|without salt)/, 3],
    ['olive oil', /^Oil, olive/, 1],
    ['banana', /^Bananas, raw/, 1],
    ['peanut butter', /^Peanut butter, /, 1],
    ['chicken', /^Chicken, .*raw/, 3],
    ['milk', /^Milk, whole/, 3],
    ['oats', /^Oats, /, 1],
    ['buter', /^Butter, /, 3], // typo
    ['chiken brest', /^Chicken,? breast/, 3], // typos
  ])('[ADR-0075] "%s" traz %s entre os %i primeiros', (text, expected, n) => {
    expect(top(text, n).some((name) => expected.test(name)), top(text, 5).join(' | ')).toBe(true);
  });

  // Option D: in pt-BR the translated name is the main field and the USDA name a synonym. The expected item is named by
  // its en-US name (the artifact's stable one); the pt-BR one is machine translation and may be reviewed.
  it.each([
    ['ovo', /^Egg, whole, raw, fresh/, 3],
    ['manteiga', /^Butter, (salted|without salt)/, 3],
    ['azeite', /^Oil, olive/, 1],
    ['frango', /^Chicken, .*raw/, 3],
    ['arroz', /^Rice, white/, 3],
    ['leite', /^Milk, whole/, 3],
    ['banana', /^Bananas, raw/, 1],
    ['azeite de oliva', /^Oil, olive/, 1], // joining words left out
    ['olive oil', /^Oil, olive/, 1], // the en-US name still finds, as a synonym
  ])('[ADR-0075] pt-BR: "%s" traz %s entre os %i primeiros', (text, expected, n) => {
    expect(top(text, n, 'pt-BR').some((name) => expected.test(name)), top(text, 5, 'pt-BR').join(' | ')).toBe(true);
  });

  // Names the first machine translation got wrong or swapped (veal as "vinho", cauliflower as "vagem"…, PR 315): each
  // search brings its food first, and nothing of another food among the first three.
  it.each([
    ['vitela', /^Veal, /],
    ['ervilha', /^Peas, /],
    ['couve-flor', /^Cauliflower, /],
    ['couve flor', /^Cauliflower, /],
    ['couve', /^(Collards|Kale|Cauliflower), /],
    ['lentilha', /^Lentils, /],
    ['feijão preto', /^Beans, black/],
    ['feijões', /^Beans, /],
    ['damasco', /^Apricots?, /],
    ['ameixa', /^Plums?, /],
    ['aipo', /^Cele(ry|riac), /],
    ['pera', /^Pears, /],
    ['maçã', /^Apples, /],
    ['pêssego', /^Peaches, /],
    ['mandioca', /^(Cassava|Flour, cassava|Snacks, .*cassava)/],
    ['avelã', /^Nuts, hazelnuts/],
    ['castanha do pará', /^Nuts, brazilnuts/],
    ['castanha de caju', /^Nuts, cashew/],
    ['limão', /^(Limes?|Lemons?)\b/],
    ['limões', /^(Limes?|Lemons?)\b/],
    ['maminha', /^Beef, .*tri-tip/],
    ['picanha', /^Beef, .*(cap|coulotte)/],
    ['peito de frango cru', /^Chicken.* (breast|tenders)/],
    ['camarão', /^Crustaceans, shrimp/],
    ['alho', /^(Garlic|Leeks)/],
    ['berinjela', /^Eggplant, /],
    ['nabo', /^Turnips/],
    ['abacaxi', /^Pineapple/],
    ['espinafre', /^(Spinach|Mustard spinach|New Zealand spinach)/],
  ])('[ADR-0075] pt-BR: "%s" só traz %s nos 3 primeiros', (text, expected) => {
    const names = top(text, 3, 'pt-BR');
    expect(names.length > 0 && names.every((name) => expected.test(name)), names.join(' | ')).toBe(true);
  });

  it('[ADR-0075] pt-BR: "vinho" não traz vitela', () => {
    expect(top('vinho', 50, 'pt-BR').filter((name) => /^Veal/.test(name))).toEqual([]);
  });

  it('[ADR-0075] pt-BR: erro de digitação só conta quando nada é achado como foi digitado', () => {
    expect(top('mantega', 3, 'pt-BR').some((name) => /^Butter/.test(name))).toBe(true);
    expect(top('maminha', 50, 'pt-BR').filter((name) => /^Seaweed/.test(name))).toEqual([]);
  });

  it('[ADR-0075] dois alimentos diferentes não ficam com o mesmo nome em pt-BR', () => {
    const items = readArtifact(readFileSync(ARTIFACT));
    // The same food written in two ways by the USDA: "Flour, rice, brown" and "Rice flour, brown".
    const key = (name: string) => [...new Set(normalize(name).split(/[^a-z0-9]+/).filter((w) => !['or', 'meal', 'with', 'fortified'].includes(w)))].sort().join(' ');
    const english = new Map<string, Set<string>>();
    for (const i of items) english.set(i.names!['pt-BR']!, (english.get(i.names!['pt-BR']!) ?? new Set()).add(key(i.name)));
    expect([...english].filter(([, names]) => names.size > 1).map(([pt, names]) => `${pt}: ${[...names].join(' | ')}`)).toEqual([]);
  });

  it('[ADR-0075] todo item do catálogo base tem o nome em pt-BR, marcado como tradução automática', () => {
    const items = readArtifact(readFileSync(ARTIFACT)) as Array<{ names?: { 'pt-BR'?: string }; translation?: string }>;
    expect(items.filter((i) => !i.names?.['pt-BR']?.trim() || i.translation !== 'machine')).toEqual([]);
  });

  it('[ADR-0075] en-US não procura no nome em pt-BR ("ovo" não acha nada em inglês)', () => {
    expect(top('ovo', 5, 'en-US')).toEqual([]);
  });

  it('[ADR-0075] papinhas, fast food e restaurante descem, mas continuam achados', () => {
    const page = index.search({ needle: 'banana', exclude: none, offset: 0, limit: 500 });
    const firstFive = page.ids.slice(0, 5);
    expect(firstFive.every((id) => groupOf.get(id) !== 'prepared-meals')).toBe(true);
    expect(page.ids.some((id) => /^Babyfood/.test(nameOf.get(id)!))).toBe(true);
  });

  it('[ADR-0075] palavra inteira vem antes do começo de palavra ("egg" antes de "Eggplant")', () => {
    const names = top('egg', 10);
    expect(names.findIndex((n) => /^Egg, /.test(n))).toBeLessThan(Math.max(0, names.findIndex((n) => /^Eggplant/.test(n))) || 10);
  });

  it('[ADR-0075] erro de digitação só em palavras com mais de 4 letras; sem resultado continua vazio', () => {
    expect(top('xqzw', 5)).toEqual([]);
    expect(top('ric', 50).every((n) => /\bric/i.test(normalize(n)))).toBe(true);
  });

  it('[ADR-0075] termos: sem acento, minúsculos, plural simples; cabeça = duas primeiras partes do nome', () => {
    expect(searchTerm('Bananas')).toBe('banana');
    expect(searchTerm('Feijões')).toBe('feijo');
    expect(searchTerm('glass')).toBe('glass');
    expect(searchTerm('(')).toBeNull();
    expect(nameHead('Oil, olive, salad or cooking')).toBe('Oil  olive');
  });

  it('[ADR-0075] mesma busca, mesma ordem (desempate pelo nome) e paginação sem repetir item', () => {
    const a = index.search({ needle: 'cheese', exclude: none, offset: 0, limit: 20 });
    const b = index.search({ needle: 'cheese', exclude: none, offset: 20, limit: 20 });
    expect(index.search({ needle: 'cheese', exclude: none, offset: 0, limit: 20 }).ids).toEqual(a.ids);
    expect(new Set([...a.ids, ...b.ids]).size).toBe(40);
    expect(a.total).toBe(b.total);
  });
});
