import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { pluralOf, takesPlural } from '../src/adapters/inbound/ui/measure-plural.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url));

/** The measure names of the base catalog, as loaded in each environment. */
const catalogNames = (): string[] => {
  const lines = gunzipSync(read('../../../../../ferramentas-de-carga/alimentos/artefato/alimentos-base.jsonl.gz')).toString('utf8').split('\n');
  const names = lines.filter(Boolean).flatMap((line) => (JSON.parse(line) as { measures: { name?: string }[] }).measures.flatMap((m) => m.name ?? []));
  return [...new Set(names)];
};

const written = (name: string, language: 'pt-BR' | 'en-US') => (takesPlural(name, language) ? pluralOf(name, language) : name);
const table = (language: 'pt-BR' | 'en-US', cases: Record<string, string>) => expect(Object.fromEntries(Object.keys(cases).map((n) => [n, written(n, language)]))).toEqual(cases);

describe('DIV-2035 Plural das medidas com nome livre', () => {
  it('em português: palavra inteira terminada em vogal; abreviação, expressão e as outras ficam', () => {
    table('pt-BR', {
      escumadeira: 'escumadeiras', caixinha: 'caixinhas', concha: 'conchas', sachê: 'sachês', bisnagão: 'bisnagões', porção: 'porções',
      grão: 'grãos', mão: 'mãos', pão: 'pães', colher: 'colheres',
      ovo: 'ovos', uva: 'uvas', pé: 'pés', noz: 'nozes', cda: 'cda', lt: 'lt', kg: 'kg',
      un: 'un', pct: 'pct', 'pote da vó': 'pote da vó', barril: 'barril', anel: 'anel',
    });
  });

  it('em português, as medidas do catálogo base (em inglês) não ganham plural inventado', () => {
    table('pt-BR', { roll: 'roll', container: 'container', cracker: 'cracker', order: 'order', shell: 'shell', pepper: 'pepper', tbsp: 'tbsp', jar: 'jar', bar: 'bar', pie: 'pies', cookie: 'cookies', package: 'packages', potato: 'potatoes', jumbo: 'jumbo', mini: 'mini' });
  });

  it('em inglês: es, ies, os irregulares e os que não mudam', () => {
    table('en-US', {
      sandwich: 'sandwiches', pouch: 'pouches', dash: 'dashes', patty: 'patties', pastry: 'pastries', berry: 'berries', kidney: 'kidneys',
      leaf: 'leaves', loaf: 'loaves', half: 'halves', goose: 'geese', tomato: 'tomatoes', roll: 'rolls', container: 'containers',
      goldfish: 'goldfish', crayfish: 'crayfish', shrimp: 'shrimp', each: 'each', jumbo: 'jumbo', chips: 'chips', tbsp: 'tbsp', un: 'un',
      jar: 'jars', bar: 'bars', can: 'cans', pie: 'pies', box: 'boxes', egg: 'eggs', cup: 'cups', tsp: 'tsp', oz: 'oz', lb: 'lb',
    });
  });

  it('nenhuma medida do catálogo base sai com um plural impossível', () => {
    const names = catalogNames();
    expect(names.length).toBeGreaterThan(1000);
    const changed = (language: 'pt-BR' | 'en-US') => names.map((n) => written(n, language)).filter((w, i) => w !== names[i]);
    expect(changed('en-US').filter((w) => /(chs|shs|xs|zs|[^aeiou]ys|fs|ss|atos)$/i.test(w) && !/(puffs)$/i.test(w))).toEqual([]);
    // In Portuguese only names that end in a vowel change, and only by an "s" ("potatoes" and "geese" are the English ones).
    expect(changed('pt-BR').filter((w) => !/[aeiou]s$/i.test(w))).toEqual(['geese']);
  });

  it('a regra é a mesma em Alimentos, Receitas e Cardápio', () => {
    const [foods, recipes, menu] = ['foods', 'recipes', 'menu'].map((m) => read(`../../${m}/src/adapters/inbound/ui/measure-plural.ts`).toString('utf8'));
    expect(recipes).toBe(foods);
    expect(menu).toBe(foods);
  });
});
