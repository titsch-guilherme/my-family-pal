// @vitest-environment jsdom
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, heading, renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-007 Excluir alimento próprio', () => {
  it('[RF-ALI-ALIMENTO-007] C01 Exclusão de alimento sem uso', async () => {
    const h = await renderFoods('/foods/alimento-granola-caseira');
    await heading('Granola caseira');
    await click('Mais ações');
    await click('Excluir');
    const dialog = await screen.findByRole('alertdialog', { name: 'Excluir “Granola caseira”?' });
    expect(dialog.textContent).toContain('Ele sai da busca da família.');
    await click(/^Excluir$/);
    await waitFor(() => expect(family(h.state, 'Granola caseira')).toBeUndefined());
    expect(await screen.findByText('Alimento excluído.')).toBeTruthy();
    expect(await screen.findByText('Da família (2)')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-007] C02 Alimento em uso: o app recusa e lista as receitas que o usam', async () => {
    const h = await renderFoods('/foods/alimento-pao-de-queijo-da-vo');
    await heading('Pão de queijo da vó');
    await click('Mais ações');
    await click('Excluir');
    await screen.findByRole('alertdialog');
    await click(/^Excluir$/);
    expect(await screen.findByText('Este alimento está nas receitas “Café colonial de domingo”. Tire-o delas antes de excluir.')).toBeTruthy();
    expect(family(h.state, 'Pão de queijo da vó')).toBeTruthy();
  });
});
