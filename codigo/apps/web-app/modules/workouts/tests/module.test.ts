import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import featureModule from '../src/module.tsx';

describe('remote workouts', () => {
  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'workouts' }).navItems).toHaveLength(1);
  });
});
