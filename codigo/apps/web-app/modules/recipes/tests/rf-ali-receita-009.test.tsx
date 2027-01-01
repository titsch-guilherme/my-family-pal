// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CURRY, renderRecipes, words } from './harness.tsx';

describe('RF-ALI-RECEITA-009 Valores por ingrediente e nutrientes por porção', () => {
  it('[RF-ALI-RECEITA-009] C01 Conteúdo por porção: cada ingrediente mostra sua parte de uma porção, e a porção a distribuição das calorias', async () => {
    await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByText('620');
    expect(screen.getByRole('img', { name: /Carboidrato \d+%, proteína \d+%, gordura \d+% das calorias/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Peito de frango/ }));
    expect(await screen.findByText('Por porção: 125 g · 206 kcal · C 0 g · P 38,8 g · G 4,5 g')).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-009] C02 Nutrientes por porção: soma dos ingredientes, marcada como parcial se falta em algum', async () => {
    await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByText('620');
    const facts = document.querySelector('.mfp-nutrition-facts')!;
    expect(words(facts)).toContain('Fibras 2,1 g');
    expect(words(facts)).toContain('Sódio * 310 mg');
    expect(screen.getByText('* Parcial: algum ingrediente não informa este dado.')).toBeTruthy();
    // The kind goes short under "Gordura", as in the prototype and the food detail (DIV-2771).
    const names = [...document.querySelectorAll('.mfp-nutrition-facts dt')].map((dt) => dt.textContent);
    expect(names[names.indexOf('Gordura') + 1]).toMatch(/^Saturada( \*)?$/);
  });
});
