// @vitest-environment jsdom
// Card Perigo (zona de perigo, RN-IDF-MEMBRO-014): sobretítulo, um botão de perigo por ação e a linha do que ele apaga.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DangerZone } from '../src/index.ts';

afterEach(cleanup);

describe('DangerZone', () => {
  it('[RF-IDF-MEMBRO-008] C03 mostra cada ação com o que ela apaga, numa seção com o título', () => {
    const onClick = vi.fn();
    render(<DangerZone title="Zona de perigo" actions={[{ key: 'delete', label: 'Excluir conta', note: 'Apaga a sua conta.', onClick }]} />);
    const zone = screen.getByRole('region', { name: 'Zona de perigo' });
    expect(zone.className).toContain('mfp-card--danger');
    fireEvent.click(within(zone).getByRole('button', { name: 'Excluir conta' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(within(zone).getByText('Apaga a sua conta.').className).toBe('mfp-card__danger-note');
  });

  it('[RF-IDF-MEMBRO-008] C04 sem ação destrutiva, nada aparece', () => {
    const { container } = render(<DangerZone title="Zona de perigo" actions={[]} />);
    expect(container.innerHTML).toBe('');
  });
});
