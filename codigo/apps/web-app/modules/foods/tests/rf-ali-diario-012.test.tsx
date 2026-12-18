// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { partialNotes } from '../src/adapters/inbound/ui/diary/DiaryDetailPages.tsx';
import { renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-DIARIO-012 Nutrientes do dia', () => {
  it('[RF-ALI-DIARIO-012] C01 Nutrientes somados', async () => {
    await renderFoods('/diary');
    fireEvent.click(await screen.findByRole('button', { name: 'Mais ações' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Nutrientes de hoje' }));
    expect(await screen.findByRole('heading', { name: 'Nutrientes de hoje', level: 2 })).toBeTruthy();
    const labels = [...document.querySelectorAll('.mfp-nutrition-facts dt')].map((el) => el.textContent);
    expect(labels.slice(0, 2)).toEqual(['Calorias', 'Carboidrato']);
    expect(labels.some((l) => l?.startsWith('Fibra'))).toBe(true);
    expect(screen.getByText('Valores de cada registro guardados na hora de registrar.')).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-012] C02 Nutriente com dado parcial', async () => {
    await renderFoods('/diary/nutrients');
    expect((await screen.findAllByText(/^\* Parcial: \d+ (item sem|itens sem) /)).length).toBeGreaterThan(0);
    // The " *" is the component's (`.is-partial`), as in the prototype Diario `nutrientes` (DIV-307).
    expect([...document.querySelectorAll('.mfp-nutrition-facts dt.is-partial')].length).toBeGreaterThan(0);
  });

  it('[RF-ALI-DIARIO-012] C02 Nutriente com dado parcial: a nota conta os itens de cada nutriente, no singular ou no plural (DIV-199)', () => {
    expect(partialNotes([{ id: 'sodium', missing: 1 }, { id: 'fiber', missing: 0 }])).toEqual(['* Parcial: 1 item sem este dado']);
    expect(partialNotes([{ id: 'sodium', missing: 2 }, { id: 'fiber', missing: 2 }])).toEqual(['* Parcial: 2 itens sem este dado']);
    expect(partialNotes([{ id: 'sodium', missing: 1 }, { id: 'fiber', missing: 2 }, { id: 'sugars', missing: 2 }])).toEqual(['* Parcial: 1 item sem sódio', '* Parcial: 2 itens sem fibras e açúcares']);
    expect(partialNotes([{ id: 'sodium', missing: 0 }])).toEqual([]);
  });
});
