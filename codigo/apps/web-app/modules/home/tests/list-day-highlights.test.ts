import { assertFeatureModule } from '@mfp/web-navigation/react';
import { describe, expect, it } from 'vitest';
import { createFakeDayHighlightRepository } from '../src/adapters/outbound/fake-day-highlight-repository.ts';
import { createListDayHighlights } from '../src/application/list-day-highlights.ts';
import featureModule from '../src/module.tsx';

describe('remote home', () => {
  it('caso de uso listDayHighlights ordena por título', async () => {
    const listDayHighlights = createListDayHighlights({
      repository: createFakeDayHighlightRepository([
        { id: '2', title: 'b' },
        { id: '1', title: 'a' },
      ]),
    });
    expect((await listDayHighlights()).map((i) => i.id)).toEqual(['1', '2']);
  });

  it('cumpre o contrato FeatureModule', () => {
    expect(assertFeatureModule(featureModule, { id: 'home' }).navItems).toHaveLength(1);
  });
});
