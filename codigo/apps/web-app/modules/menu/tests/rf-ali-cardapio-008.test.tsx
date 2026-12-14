// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderMenu } from './harness.tsx';

describe('RF-ALI-CARDAPIO-008 Navegar entre semanas e consultar semanas passadas', () => {
  it('[RF-ALI-CARDAPIO-008] C01 Navegação: a semana seguinte mostra o cardápio dela ou "Ainda não há cardápio para esta semana"', async () => {
    const h = await renderMenu('/menu');
    await screen.findByText('Esta semana');
    fireEvent.click(screen.getByRole('button', { name: 'Próxima semana' }));
    expect(await screen.findByText('Ainda não há cardápio para esta semana')).toBeTruthy();
    expect(h.location()).toBe('/menu?week=2026-12-14');
    expect(screen.getByText('14 a 20 de dezembro')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-008] C02 Semana passada: somente leitura', async () => {
    await renderMenu('/menu');
    await screen.findByText('Esta semana');
    fireEvent.click(screen.getByRole('button', { name: 'Semana anterior' }));
    await waitFor(() => expect(screen.getByText('30 de novembro a 6 de dezembro · aprovado')).toBeTruthy());
    expect(screen.getAllByText('Semana passada').length).toBeGreaterThan(0);
    expect(screen.getByText('Semana passada. Só consulta: para usar de novo, repita a semana.')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /^Ajustar / })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Repetir esta semana' })).toBeTruthy();
  });
});
