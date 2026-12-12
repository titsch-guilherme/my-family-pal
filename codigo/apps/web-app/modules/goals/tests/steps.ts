// Steps shared by the goal scenarios.
import { fireEvent, screen } from '@testing-library/react';

export const type = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

/** Fills a DatePicker field (ui-web DateField) by typing: opens it, switches to "Digitar" and confirms with Enter. */
export function pickDate(label: string | RegExp, iso: string) {
  const name = typeof label === 'string' ? new RegExp(`^${label}`) : label;
  fireEvent.click(screen.getByRole('button', { name }));
  fireEvent.click(screen.getByRole('button', { name: /^(Digitar|Type the date)$/ }));
  const input = screen.getByPlaceholderText(/^(dd\/mm\/aaaa|mm\/dd\/yyyy)$/) as HTMLInputElement;
  const [y, m, d] = iso.split('-');
  fireEvent.change(input, { target: { value: input.placeholder.startsWith('dd') ? `${d}/${m}/${y}` : `${m}/${d}/${y}` } });
  fireEvent.keyDown(input, { key: 'Enter' });
}

export async function click(name: string | RegExp, role: 'button' | 'link' | 'radio' | 'checkbox' = 'button') {
  fireEvent.click(await screen.findByRole(role, { name }));
}
