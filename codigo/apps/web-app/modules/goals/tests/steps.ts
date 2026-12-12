// Steps shared by the goal scenarios.
import { fireEvent, screen } from '@testing-library/react';

export const type = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

export async function click(name: string | RegExp, role: 'button' | 'link' | 'radio' | 'checkbox' = 'button') {
  fireEvent.click(await screen.findByRole(role, { name }));
}
