import { describe, expect, it } from 'vitest';
import { DESTINATIONS, resolveShortcuts, shortcutOptions, toggleShortcut, type Destination } from '../src/index.ts';

const calendar = { id: 'calendar', icon: 'home', mounts: ['calendar'], sections: [], root: '/calendar' } as unknown as Destination;
const sixDestinations = [...DESTINATIONS, calendar];

describe('RF-INI-ATALHO-002 escolher os atalhos', () => {
  it('[RF-INI-ATALHO-002] C01 Escolher atalhos: seções de cada destino e destinos sem seção, sem o Início', () => {
    expect(shortcutOptions(DESTINATIONS).map((o) => o.id)).toEqual([
      'nutrition/diary',
      'nutrition/menu',
      'nutrition/recipes',
      'nutrition/foods',
      'health/workouts',
      'health/goals',
      'health/measurements',
      'assistant',
      'family',
    ]);
    expect(toggleShortcut([], 'nutrition/recipes')).toEqual(['nutrition/recipes']);
    expect(toggleShortcut(['nutrition/recipes'], 'nutrition/recipes')).toEqual([]);
  });

  it('[RF-INI-ATALHO-002] C02 Limite de atalhos: o quinto não entra', () => {
    const four = ['nutrition/menu', 'nutrition/recipes', 'health/measurements', 'assistant'];
    expect(toggleShortcut(four, 'family')).toEqual(four);
  });
});

describe('RF-INI-ATALHO-001 e -003 atalhos do Início', () => {
  it('[RF-INI-ATALHO-001] C02 Atalho para uma seção abre a rota da seção, na ordem escolhida', () => {
    const shown = resolveShortcuts(['health/measurements', 'nutrition/recipes'], DESTINATIONS);
    expect(shown.map((s) => [s.id, s.to])).toEqual([
      ['health/measurements', DESTINATIONS[2]!.sections[2]!.to],
      ['nutrition/recipes', DESTINATIONS[1]!.sections[2]!.to],
    ]);
  });

  it('[RF-INI-ATALHO-001] C03 Sem atalhos: lista vazia escolhida não mostra nada; destino que sumiu sai sem aviso', () => {
    expect(resolveShortcuts([], sixDestinations)).toEqual([]);
    expect(resolveShortcuts(['calendar', 'assistant'], DESTINATIONS).map((s) => s.id)).toEqual(['assistant']);
  });

  it('[RF-INI-ATALHO-003] C01 Destinos em "Mais" viram atalhos', () => {
    expect(resolveShortcuts(null, sixDestinations).map((s) => s.id)).toEqual(['family', 'calendar']);
  });

  it('[RF-INI-ATALHO-003] C02 Cinco destinos ou menos: sem atalho padrão', () => {
    expect(resolveShortcuts(null, DESTINATIONS)).toEqual([]);
  });
});
