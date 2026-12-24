// @vitest-environment jsdom
// The module tour with the real pages of the artifact and an in-memory record (09-onboarding).
import { parseRuntimeConfig } from '@mfp/web-config';
import { createSeenStore, SEEN_KEY, type SeenStore } from '@mfp/web-onboarding';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter, useLocation, useNavigate, type InitialEntry } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeOverlay } from '../src/adapters/inbound/ui/HomeOverlay.tsx';
import { ModuleTour } from '../src/adapters/inbound/ui/ModuleTour.tsx';
import type { PageView } from '../src/adapters/inbound/ui/page-view.ts';
import onboardingModule from '../src/module.tsx';

const EVERYTHING = ['home', 'nutrition', 'health', 'tasks', 'assistant', 'family'];
let data: Map<string, string>;
let store: SeenStore;
let requests: string[];

function Browser() {
  const navigate = useNavigate();
  return (
    <>
      <output data-testid="where">{useLocation().pathname}</output>
      <button type="button" onClick={() => void navigate(-1)}>
        voltar do navegador
      </button>
    </>
  );
}
function Home({ launched }: { readonly launched: readonly string[] }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <h1>Boa noite, Guilherme</h1>
      <a href="/recipes">Receitas</a>
      {open ? <HomeOverlay launched={launched} store={store} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
function open(launched: readonly string[] = EVERYTHING, history: InitialEntry[] = ['/family', '/home']) {
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async (input) => (requests.push(String(input)), Response.json({})) });
  render(
    <WebRuntimeProvider runtime={runtime}>
      <MemoryRouter initialEntries={history} initialIndex={history.length - 1}>
        <Home launched={launched} />
        <Browser />
      </MemoryRouter>
    </WebRuntimeProvider>,
  );
}
const tour = () => screen.queryByRole('dialog', { name: /Conheça o app|Get to know the app/ });
const title = () => tour()!.querySelector('h1')!.textContent;
const scene = () => document.querySelector('.mfp-module-scene')!.getAttribute('data-scene');
const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const recorded = () => JSON.parse(data.get(SEEN_KEY) ?? 'null') as unknown;
const swipe = (from: number, to: number, vertical = 0) => {
  const at = (clientX: number, clientY: number) => ({ clientX, clientY });
  fireEvent.touchStart(tour()!, { touches: [at(from, 300)] });
  fireEvent.touchEnd(tour()!, { touches: [], changedTouches: [at(to, 300 + vertical)] });
};

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  data = new Map();
  store = createSeenStore(() => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) }));
  requests = [];
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('RF-ONB-MODULOS-001 e -002', () => {
  it('[RF-ONB-MODULOS-001] C05 abre completa sem nenhuma chamada de rede', () => {
    open();
    expect(title()).toBe('A casa inteira num lugar só');
    for (let i = 0; i < 5; i++) tap('Continuar');
    expect(title()).toBe('É só pedir');
    expect(requests).toEqual([]);
  });

  it('[RF-ONB-MODULOS-002] C01 avançar pelo botão e deslizando, com a posição', () => {
    open();
    tap('Continuar');
    expect(title()).toBe('Cada um tem o seu lugar');
    swipe(300, 120);
    expect(title()).toBe('O jantar já está resolvido');
    expect(screen.getByText('3 de 6')).toBeTruthy();
    // Scrolling the text is not a swipe, nor is a short move.
    swipe(300, 200, 160);
    swipe(300, 270);
    expect(title()).toBe('O jantar já está resolvido');
  });

  it('[RF-ONB-MODULOS-002] C02 voltar pelo botão, deslizando e pelo navegador', () => {
    open();
    for (const back of [() => tap('Voltar'), () => swipe(100, 300), () => tap('voltar do navegador')]) {
      while (title() !== 'O jantar já está resolvido') tap('Continuar');
      back();
      expect(title()).toBe('Cada um tem o seu lugar');
    }
  });

  it('na primeira página não há botão de voltar', () => {
    open();
    expect(screen.queryByRole('button', { name: 'Voltar' })).toBeNull();
    swipe(100, 300);
    expect(title()).toBe('A casa inteira num lugar só');
  });

  it('[RF-ONB-MODULOS-002] C04 terminar fecha, mostra o Início e tira as páginas do histórico', () => {
    open();
    for (let i = 0; i < 5; i++) tap('Continuar');
    expect(screen.queryByRole('button', { name: 'Pular' })).toBeNull();
    tap('Começar');
    expect(tour()).toBeNull();
    expect(recorded()).toEqual({ version: 1, seen: { family: 1, nutrition: 1, health: 1, 'tasks-calendar': 1, assistant: 1 } });
    tap('voltar do navegador');
    expect(screen.getByTestId('where').textContent).toBe('/family');
  });

  it('[RF-ONB-MODULOS-002] C05 nada avança sozinho', () => {
    vi.useFakeTimers();
    open();
    act(() => void vi.advanceTimersByTime(60_000));
    expect(title()).toBe('A casa inteira num lugar só');
  });
});

describe('RF-ONB-MODULOS-003', () => {
  it('[RF-ONB-MODULOS-003] C01 pular na primeira página fecha sem confirmação e grava todos', () => {
    open();
    tap('Pular');
    expect(tour()).toBeNull();
    expect(recorded()).toEqual({ version: 1, seen: { family: 1, nutrition: 1, health: 1, 'tasks-calendar': 1, assistant: 1 } });
  });
});

describe('RF-ONB-MODULOS-004', () => {
  it('[RF-ONB-MODULOS-004] C01 as mesmas formas vão de uma cena à outra', async () => {
    open();
    const shapes = [...document.querySelectorAll('.mfp-module-scene rect')];
    expect(shapes).toHaveLength(8);
    tap('Continuar');
    await waitFor(() => expect(scene()).toBe('family'));
    tap('Continuar');
    expect(scene()).toBe('nutrition');
    expect([...document.querySelectorAll('.mfp-module-scene rect')]).toEqual(shapes);
  });

  it('[RF-ONB-MODULOS-004] C02 com movimento reduzido a cena já nasce pronta, com o mesmo texto e as mesmas ações', () => {
    const page: PageView = { key: 'health', scene: 'health', kicker: 'Saúde', entries: [{ title: 'Treine sem perder a conta', body: 'Siga o treino.' }], firstTime: true };
    render(
      <MemoryRouter>
        <ModuleTour pages={[page]} still onLeave={() => {}} onClose={() => {}} />
      </MemoryRouter>,
    );
    expect(scene()).toBe('health');
    expect(document.querySelector('.mfp-module-scene--still')).toBeTruthy();
    expect(title()).toBe('Treine sem perder a conta');
    expect(screen.getByRole('button', { name: 'Começar' })).toBeTruthy();
  });

  it('[RF-ONB-MODULOS-004] C03 trocar de página não espera a animação', () => {
    vi.useFakeTimers();
    open();
    tap('Continuar');
    tap('Continuar');
    expect(title()).toBe('O jantar já está resolvido');
  });
});

describe('RF-ONB-MODULOS-005', () => {
  it('[RF-ONB-MODULOS-005] C01 o foco vai para o título, a cena é ignorada e a posição é lida', () => {
    open();
    expect(document.activeElement?.textContent).toBe('A casa inteira num lugar só');
    tap('Continuar');
    tap('Continuar');
    expect(document.activeElement?.textContent).toBe('O jantar já está resolvido');
    expect(document.querySelector('.mfp-module-scene')!.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('progressbar', { name: 'Progresso da apresentação' }).getAttribute('aria-valuetext')).toBe('Página 3 de 6');
  });

  it('[RF-ONB-MODULOS-005] C04 pelo teclado o foco não sai da apresentação, e Esc não a fecha', () => {
    open();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(tour()).not.toBeNull();
    // From the title backwards: "Pular" comes before it.
    const skip = screen.getByRole('button', { name: 'Pular' });
    const next = screen.getByRole('button', { name: 'Continuar' });
    skip.focus();
    fireEvent.keyDown(skip, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(next);
    fireEvent.keyDown(next, { key: 'Tab' });
    expect(document.activeElement).toBe(skip);
  });

  it('[RF-ONB-MODULOS-005] C04 com um botão só, voltar do título também fica dentro', () => {
    store.record({ family: 1, nutrition: 1, health: 1, assistant: 1 });
    open();
    const title = document.activeElement!;
    expect(title.tagName).toBe('H1');
    fireEvent.keyDown(title, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Entendi' }));
  });
});

describe('novidades e registro', () => {
  it('[RF-ONB-NOVIDADE-001] C01 uma novidade: uma página só, "Novidade em Alimentação", com "Entendi"', () => {
    const page: PageView = { key: 'nutrition', scene: 'nutrition', kicker: 'Novidade em Alimentação', entries: [{ title: 'A lista de compras se escreve sozinha', body: 'O cardápio vira uma lista.' }], firstTime: false };
    const onLeave = vi.fn();
    render(
      <MemoryRouter>
        <ModuleTour pages={[page]} onLeave={onLeave} onClose={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Novidade em Alimentação')).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pular' })).toBeNull();
    tap('Entendi');
    expect(onLeave).toHaveBeenCalledWith(0, 1);
  });

  it('[RF-ONB-NOVIDADE-002] C01 módulo novo: só a página dele, com a etiqueta "Novo"', () => {
    store.record({ family: 1, nutrition: 1, health: 1, assistant: 1 });
    open();
    expect(title()).toBe('A semana à vista de todos');
    expect(screen.getByText('Novo')).toBeTruthy();
    tap('Entendi');
    expect(tour()).toBeNull();
  });

  it('[RF-ONB-REGISTRO-003] C01 fechar em Saúde e abrir de novo continua em Saúde, contando só o que falta', () => {
    open();
    for (let i = 0; i < 3; i++) tap('Continuar');
    expect(title()).toBe('Treine sem perder a conta');
    cleanup();
    open();
    expect(title()).toBe('Treine sem perder a conta');
    expect(screen.getByText('1 de 3')).toBeTruthy();
    // The record has only what was seen: what was left out comes back like a module that arrived later (DEC-1375).
    expect(screen.getByText('Novo')).toBeTruthy();
  });

  it('[RF-ONB-REGISTRO-001] C05 sem poder gravar, fecha normalmente e sem mensagem', () => {
    store = createSeenStore(() => undefined);
    open();
    tap('Pular');
    expect(tour()).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    cleanup();
    open();
    expect(tour()).toBeNull();
  });

  it('[RF-ONB-REGISTRO-002] C04 com os dados do navegador apagados, a apresentação inteira volta', () => {
    open();
    tap('Pular');
    cleanup();
    data.clear();
    open();
    expect(title()).toBe('A casa inteira num lugar só');
    expect(screen.getByText('1 de 6')).toBeTruthy();
  });

  it('takes its pages out of the history also after a reload half way', () => {
    // What the browser keeps of a tour reloaded on its third page: the entries, with the id of the page load before.
    const entry = (depth: number) => ({ pathname: '/home', state: { tour: { id: 'before', index: depth, depth } } });
    store.record({ family: 1 });
    open(EVERYTHING, ['/family', '/home', entry(1), entry(2)]);
    tap('Continuar');
    tap('Pular');
    tap('voltar do navegador');
    expect(screen.getByTestId('where').textContent).toBe('/family');
  });

  it('shows the pages in English when the interface is in English', () => {
    document.documentElement.lang = 'en-US';
    open(['nutrition']);
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(title()).toBe('Dinner is already sorted');
    expect(screen.getByText('Food')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Get started' })).toBeTruthy();
  });

  it('is a module without an address: the shell draws the overlay', () => {
    expect(onboardingModule.routes).toEqual([]);
    expect(onboardingModule.homeOverlay).toBe(HomeOverlay);
  });
});
