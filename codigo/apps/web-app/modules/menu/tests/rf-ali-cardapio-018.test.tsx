// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GeneratingPanel, PHRASE_MS } from '../src/adapters/inbound/ui/generating.tsx';
import { t } from '../src/adapters/inbound/ui/texts.ts';
import { createFakeMenuGateway } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { MenuError } from '../src/domain/menu-gateway.ts';
import { stateWithDraft } from './menu-steps.ts';
import { click, NEXT_WEEK, renderMenu } from './harness.tsx';

document.documentElement.lang = 'pt-BR';
const phrase = () => document.querySelector('.mfp-menu-generating__phrase')!.textContent;
const bar = () => parseInt(document.querySelector<HTMLElement>('.mfp-menu-generating__bar')!.style.getPropertyValue('--mfp-progress-value'), 10);
const scene = () => document.querySelector('.mfp-module-scene')!;
const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('RF-ALI-CARDAPIO-018 Acompanhar a geração do cardápio', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('[RF-ALI-CARDAPIO-018] C01 Cena e frases enquanto gera: começa pelo caderno, troca a cada 1,6 s e não repete', () => {
    render(<GeneratingPanel ready={false} onDone={() => {}} />);
    expect(phrase()).toBe('Abrindo o caderno de receitas…');
    expect(scene().getAttribute('data-scene')).toBe('menu-recipes');
    const seen = [phrase()];
    let last = bar();
    for (let i = 0; i < 8; i++) {
      pass(PHRASE_MS);
      seen.push(phrase());
      expect(bar()).toBeGreaterThanOrEqual(last);
      last = bar();
    }
    expect(new Set(seen).size).toBe(9);
    expect(last).toBeLessThan(93);
  });

  it('[RF-ALI-CARDAPIO-018] C02 O cardápio fica pronto: depois de três frases, a barra se completa e ele abre', () => {
    const onDone = vi.fn();
    const { rerender } = render(<GeneratingPanel ready={false} onDone={onDone} />);
    pass(PHRASE_MS * 4);
    rerender(<GeneratingPanel ready onDone={onDone} />);
    expect(bar()).toBe(100);
    pass(500);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('[RF-ALI-CARDAPIO-018] C03 Pronto antes da terceira frase: a tela continua e "Ver agora" abre na hora', () => {
    const onDone = vi.fn();
    render(<GeneratingPanel ready onDone={onDone} />);
    pass(PHRASE_MS * 2);
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Ver agora' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('[RF-ALI-CARDAPIO-018] C03 sem tocar em nada, abre sozinho depois da terceira frase', () => {
    const onDone = vi.fn();
    render(<GeneratingPanel ready onDone={onDone} />);
    pass(PHRASE_MS * 3);
    pass(500);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('[RF-ALI-CARDAPIO-018] C04 Demora maior que o normal: passados 15 s, a frase muda e fica', () => {
    render(<GeneratingPanel ready={false} onDone={() => {}} />);
    pass(15_000);
    expect(phrase()).toBe('Está demorando mais que o normal. Ainda estamos montando.');
    pass(PHRASE_MS * 3);
    expect(phrase()).toBe('Está demorando mais que o normal. Ainda estamos montando.');
    expect(bar()).toBe(92);
  });

  it('[RF-ALI-CARDAPIO-018] C06 Movimento reduzido: cena parada, frases trocam e não há tempo mínimo', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    const onDone = vi.fn();
    const { rerender } = render(<GeneratingPanel ready={false} onDone={onDone} />);
    expect(scene().getAttribute('class')).toContain('mfp-module-scene--still');
    const first = phrase();
    pass(PHRASE_MS);
    expect(phrase()).not.toBe(first);
    rerender(<GeneratingPanel ready onDone={onDone} />);
    pass(0);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('[RF-ALI-CARDAPIO-018] C07 Leitor de tela: "Gerando o cardápio" uma vez e "Cardápio pronto" no fim, sem as frases', () => {
    const { rerender } = render(<GeneratingPanel ready={false} onDone={() => {}} />);
    expect(screen.getByRole('status').textContent).toBe('Gerando o cardápio');
    pass(PHRASE_MS);
    expect(screen.getByRole('status').textContent).toBe('Gerando o cardápio');
    expect(document.querySelector('.mfp-menu-generating__text')!.getAttribute('aria-hidden')).toBe('true');
    rerender(<GeneratingPanel ready onDone={() => {}} />);
    expect(screen.getByRole('status').textContent).toBe('Cardápio pronto');
  });

  it('[RN-ALI-CARDAPIO-023] as frases não citam nome, meta, dieta nem alergia', () => {
    const phrases = Object.values(t.menu.waiting).join(' ');
    expect(phrases).not.toMatch(/Guilherme|Marina|Lia|meta|dieta|alergia|intoler/i);
  });
});

describe('RF-ALI-CARDAPIO-018 na semana', () => {
  it('[RF-ALI-CARDAPIO-018] C05 Falha ao gerar: a animação para, "Tentar de novo" gera e o cardápio de antes continua', async () => {
    const state = await stateWithDraft();
    const before = structuredClone(state.menus[NEXT_WEEK]);
    const fake = createFakeMenuGateway(state);
    let fails = true;
    const generateMenu = vi.fn(async (...args: Parameters<typeof fake.generateMenu>) => {
      if (fails) throw new MenuError('network');
      return fake.generateMenu(...args);
    });
    await renderMenu(`/menu?week=${NEXT_WEEK}`, { state, gateway: { generateMenu } });
    await click('Mais ações');
    await click('Gerar cardápio');
    await click('Gerar');
    await screen.findByRole('button', { name: 'Tentar de novo' });
    expect(document.querySelector('.mfp-menu-generating')).toBeNull();
    expect(state.menus[NEXT_WEEK]).toEqual(before);
    fails = false;
    await click('Tentar de novo');
    await click('Ver agora');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull());
    expect(generateMenu.mock.calls[1]).toEqual(generateMenu.mock.calls[0]);
  });

  it('[RF-ALI-CARDAPIO-018] C08 Completar com o app: a mesma cena até o resumo abrir', async () => {
    localStorage.clear();
    const h = await renderMenu(`/menu/plan?week=${NEXT_WEEK}`, { persona: 'planning' });
    await click('Começar');
    await click('Completar com o app');
    expect(await screen.findByText('Abrindo o caderno de receitas…')).toBeTruthy();
    await click('Ver agora');
    await waitFor(() => expect(h.location()).toBe(`/menu/plan?week=${NEXT_WEEK}&step=summary`));
  });
});
