// What the shopping list tests read from the screen: each line as "Name" or "Name · amount".
import { screen, within } from '@testing-library/react';

const lines = (list: HTMLElement) =>
  within(list)
    .queryAllByRole('checkbox')
    .map((box) => [box.getAttribute('aria-label'), box.closest('li')!.querySelector('.mfp-shopping__amount')?.textContent].filter(Boolean).join(' · '));

export const toBuyList = () => screen.findByRole('list', { name: 'A comprar' });
export const toBuy = async () => lines(await toBuyList());
export const checked = () => lines(screen.getByLabelText('Comprados'));
export const box = async (name: string) => screen.findByRole('checkbox', { name });
export const snackbar = (text: string) => screen.findByText(text);
