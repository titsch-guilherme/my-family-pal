import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { createFakeAssistantSuggestionRepository } from '../src/adapters/outbound/fake-assistant-suggestion-repository.ts';
import { createListAssistantSuggestions } from '../src/application/list-assistant-suggestions.ts';
import featureModule from '../src/module.tsx';

describe('remote assistant', () => {
  it('caso de uso listAssistantSuggestions ordena por título', async () => {
    const listAssistantSuggestions = createListAssistantSuggestions({
      repository: createFakeAssistantSuggestionRepository([
        { id: '2', title: 'b' },
        { id: '1', title: 'a' },
      ]),
    });
    expect((await listAssistantSuggestions()).map((i) => i.id)).toEqual(['1', '2']);
  });

  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'assistant' }).navItems).toHaveLength(1);
  });
});
