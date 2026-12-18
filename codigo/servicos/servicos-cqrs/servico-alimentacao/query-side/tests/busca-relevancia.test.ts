// ADR-0075: reference searches against the real load artifact. Each one names the item a person expects near the top;
// a change of the relevance rules (`RELEVANCE` in base-index.ts) that makes them worse fails here.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { BaseSearchIndex, buildIndex, nameHead, readArtifact, searchTerm } from '../src/adapters/outbound/search/base-index.ts';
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
