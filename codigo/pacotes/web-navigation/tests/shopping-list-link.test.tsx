// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { MainNavigationProvider, ShoppingListLink, useShoppingListBack } from '../src/react/index.tsx';

afterEach(cleanup);

function List() {
  return <Link to={useShoppingListBack()}>Voltar</Link>;
}

function Section() {
  const { pathname, search } = useLocation();
  return (
    <>
      <p>{`${pathname}${search}`}</p>
      <ShoppingListLink label="Lista de compras">x</ShoppingListLink>
    </>
  );
}

const show = (path: string, sections?: readonly string[]) =>
  render(
    <MainNavigationProvider value={{ launched: ['nutrition'], shortcuts: [], ...(sections ? { sections } : {}) }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/menu/shopping" element={<List />} />
          <Route path="*" element={<Section />} />
        </Routes>
      </MemoryRouter>
    </MainNavigationProvider>,
  );

describe('RF-ALI-COMPRAS-008 Abrir a lista de qualquer seção da Alimentação', () => {
  it.each(['/diary?member=lia&date=2026-12-10', '/menu', '/recipes', '/foods'])('[RF-ALI-COMPRAS-008] C03 Voltar para a seção de origem: %s', (path) => {
    show(path);
    fireEvent.click(screen.getByRole('link', { name: 'Lista de compras' }));
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(screen.getByText(path)).toBeTruthy();
  });

  it('[RF-ALI-COMPRAS-008] C03 aberta pelo endereço, "Voltar" leva ao Cardápio', () => {
    show('/menu/shopping');
    expect(screen.getByRole('link', { name: 'Voltar' }).getAttribute('href')).toBe('/menu');
  });

  it('[RF-ALI-COMPRAS-008] C01 o ícone não aparece onde o Cardápio não foi lançado', () => {
    show('/foods', ['nutrition/foods']);
    expect(screen.queryByRole('link', { name: 'Lista de compras' })).toBeNull();
    cleanup();
    show('/foods', ['nutrition/foods', 'nutrition/menu']);
    expect(screen.getByRole('link', { name: 'Lista de compras' })).toBeTruthy();
  });
});
