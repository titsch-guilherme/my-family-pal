import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import featureModule from '../src/module.tsx';

describe('goals feature module', () => {
  it('respects the FeatureModule contract with Objetivos and Medidas', () => {
    const module = assertFeatureModule(featureModule, { id: 'goals' });
    expect(module.navItems).toHaveLength(1);
    expect(module.routes.map((r) => r.path)).toEqual(['goals', 'measurements']);
  });
});
