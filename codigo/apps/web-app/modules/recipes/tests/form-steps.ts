import { fireEvent, screen } from '@testing-library/react';
import { click } from './harness.tsx';

/** Adds an ingredient through the picker: search, choose, quantity, measure. */
export async function addIngredient(search: string, name: string, quantity: string, measure?: string) {
  await click('Adicionar ingrediente');
  fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar alimento' }), { target: { value: search } });
  fireEvent.click(await screen.findByText(name));
  fireEvent.change(await screen.findByLabelText('Quanto?'), { target: { value: quantity } });
  if (measure) fireEvent.change(screen.getByLabelText('Medida'), { target: { value: measure } });
  await click('Adicionar');
  await screen.findByRole('button', { name: 'Adicionar ingrediente' });
}
