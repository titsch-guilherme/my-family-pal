// Steps shared by the scenarios of "Ajustar refeição": one person at a time, a bar for each amount.
import { fireEvent, screen } from '@testing-library/react';

export const dishName = () => document.querySelector('.mfp-menu-dish')?.textContent ?? null;
export const pickPerson = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));
export const amountField = (name: string | RegExp) => screen.findByRole<HTMLInputElement>('textbox', { name });
export const portionField = () => amountField('Porção, em porções');
export const typeIn = (field: HTMLInputElement, value: string) => {
  fireEvent.change(field, { target: { value } });
  fireEvent.blur(field);
};
/** Everyone's value of a field, in the family's order. */
export async function ofEach(names: ReadonlyArray<string>, field: () => Promise<HTMLInputElement>): Promise<string[]> {
  const values: string[] = [];
  for (const name of names) {
    await pickPerson(name);
    values.push((await field()).value);
  }
  return values;
}
