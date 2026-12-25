// @vitest-environment jsdom
// DEC-2011: "1.500" typed in Portuguese is 1500 in every number field, not only in the quantities (whose tests are with
// their RFs).
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderFoods } from './harness.tsx';

afterEach(cleanup);

const type = async (name: RegExp, value: string) => fireEvent.change(await screen.findByRole('textbox', { name }), { target: { value } });

describe('DEC-2011 separador de milhar digitado', () => {
  it('[DEC-2011] calorias rápidas: "1.200" registra 1200 kcal', async () => {
    const h = await renderFoods('/diary/add?meal=dinner');
    fireEvent.click(await screen.findByRole('button', { name: 'Calorias rápidas' }));
    await type(/^Calorias/, '1.200');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1].items[0]).toMatchObject({ quick: { kcal: 1200 } });
  });
});
