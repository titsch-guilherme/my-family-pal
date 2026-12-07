import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { createFakeAccountPreferenceRepository } from '../src/adapters/outbound/fake-account-preference-repository.ts';
import { createListAccountPreferences } from '../src/application/list-account-preferences.ts';
import featureModule from '../src/module.tsx';

describe('remote account', () => {
  it('caso de uso listAccountPreferences ordena por título', async () => {
    const listAccountPreferences = createListAccountPreferences({
      repository: createFakeAccountPreferenceRepository([
        { id: '2', title: 'b' },
        { id: '1', title: 'a' },
      ]),
    });
    expect((await listAccountPreferences()).map((i) => i.id)).toEqual(['1', '2']);
  });

  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'account' }).navItems).toHaveLength(1);
  });
});
