// @vitest-environment jsdom
import { focusManager } from '@tanstack/react-query';
import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderMenu } from './harness.tsx';
import { toBuy } from './shopping-steps.ts';

describe('RF-ALI-COMPRAS-003 Manter a lista em dia quando o cardápio muda', () => {
  afterEach(() => focusManager.setFocused(undefined));

  it('[RF-ALI-COMPRAS-003] C01 Tirar uma refeição do cardápio: ao voltar para o app, "Peito de frango" passa a 440 g no mesmo lugar', async () => {
    const h = await renderMenu('/menu/shopping');
    expect((await toBuy())[5]).toBe('Peito de frango · 875 g');
    // Marina swapped Saturday's curry on another device.
    h.state.shopping = { ...h.state.shopping, toBuy: h.state.shopping.toBuy.map((i) => (i.kind === 'menu' && i.itemId === 'peito-de-frango' ? { ...i, amount: { value: 437.5, unit: 'g' } } : i)) };
    act(() => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
    });
    await waitFor(async () => expect((await toBuy())[5]).toBe('Peito de frango · 440 g'));
  });
});
