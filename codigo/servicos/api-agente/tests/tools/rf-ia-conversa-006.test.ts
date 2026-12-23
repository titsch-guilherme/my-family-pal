import { describe, expect, it } from 'vitest';
import catalog from '../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json' with { type: 'json' };
import { MAX_SUGGESTIONS, suggestionsFor, type ChatRole } from '../../src/domain/suggestions.ts';
import { GUILHERME, as, makeApp } from '../helpers.ts';

const suggestionsOf = async (role: ChatRole): Promise<string[]> => {
  const { app } = await makeApp({ members: { read: () => Promise.resolve({ ...GUILHERME, role }) } });
  return (await app.inject({ url: '/v1/queries/GetAssistantStart', headers: as('user-1') })).json().suggestions;
};

describe('RF-IA-CONVERSA-006 Sugestões iniciais conforme permissões', () => {
  it('[RF-IA-CONVERSA-006] C01 Sugestões para administrador', async () => {
    expect(await suggestionsOf('admin')).toEqual(['weeklyMenu', 'logMeal', 'createWorkout', 'invite']);
  });

  it('[RF-IA-CONVERSA-006] C02 Sugestões para membro', async () => {
    const suggestions = await suggestionsOf('member');
    expect(suggestions).toEqual(['weeklyMenu', 'logMeal', 'createWorkout', 'logWeight']);
    expect(suggestions).not.toContain('invite');
  });

  it('a dependent only gets actions on their own data', async () => {
    expect(await suggestionsOf('dependent')).toEqual(['todayWorkout', 'logMeal', 'logWeight']);
  });

  it('every suggestion has a text in the catalog, and there are at most 4', () => {
    for (const role of ['admin', 'member', 'dependent'] as const) {
      const ids = suggestionsFor(role);
      expect(ids.length).toBeLessThanOrEqual(MAX_SUGGESTIONS);
      for (const id of ids) expect(JSON.stringify(catalog)).toContain(`"assistant.suggestion.${id}"`);
    }
  });
});
