// @vitest-environment jsdom
// Mocked cases of the proposals (RF-IA-PLANOS-001, RF-IA-REGISTRO-001).
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Conversation, MessagePart, ProposalPart, Resolution } from '../src/domain/conversation.ts';
import { button, DONE, field, open, says, ScriptedGateway, send, STARTED } from './harness.tsx';

const inMinutes = (count: number) => new Date(Date.now() + count * 60_000).toISOString();
const lunch = (more: Partial<ProposalPart> = {}): ProposalPart => ({
  type: 'proposal',
  pendingActionId: 'p1',
  kind: 'meal_log',
  title: 'Almoço',
  subtitle: 'Hoje, 8 de dezembro',
  items: [{ title: 'Arroz branco cozido', detail: '150 g · 195 kcal' }],
  total: '195 kcal',
  saveEnabled: true,
  state: 'pending',
  expiresAt: inMinutes(30),
  ...more,
});
const plan = (more: Partial<ProposalPart> = {}) =>
  lunch({ kind: 'workout_plan', title: 'Força 4 dias', items: [{ title: 'A · Peito', detail: '1 exercício · 10 min', lines: ['Supino reto · 4 × 8 a 10 · 90 s'] }], noticeKey: 'assistant.proposal.notice', ...more });
const showing = (...parts: readonly MessagePart[]): Conversation => ({
  conversationId: 'c1',
  messages: [
    { messageId: 'q', role: 'user', state: 'complete', parts: [{ type: 'text', text: 'almocei arroz' }] },
    { messageId: 'a', role: 'assistant', state: 'complete', parts },
  ],
});
const click = (name: string) => act(async () => void fireEvent.click(button(name)));
const NOT_LOGGED: MessagePart = { type: 'notice', kind: 'error', messageKey: 'assistant.proposal.logFailed' };

describe('RF-IA-REGISTRO-001 Registrar o que comeu', () => {
  it('[RF-IA-REGISTRO-001] C02 Nada registrado sem o toque: a proposta mostra tudo e espera', async () => {
    const gateway = await open(new ScriptedGateway(), showing(lunch()));
    const card = screen.getByRole('region', { name: 'Almoço' });
    for (const text of ['Proposta de refeição', 'Hoje, 8 de dezembro', 'Arroz branco cozido', '150 g · 195 kcal', '195 kcal']) expect(within(card).getByText(text)).toBeTruthy();
    expect(within(card).getAllByRole('button').map((each) => each.textContent)).toEqual(['Registrar', 'Ajustar', 'Descartar']);
    expect(gateway.decisions).toEqual([]);
  });
  it('[RF-IA-REGISTRO-001] C03 Registrar: um toque só salva, e o cartão passa a "Registrada", com "Abrir"', async () => {
    const gateway = new ScriptedGateway();
    let finish = (_: Resolution) => {};
    gateway.resolution = new Promise((resolve) => (finish = resolve));
    gateway.stored = showing(lunch({ state: 'saved', link: { destination: 'nutrition.diary', entityId: 'lia' } }));
    await open(gateway, showing(lunch()));
    await click('Registrar');
    const saving = button('Salvando…');
    expect(saving.getAttribute('aria-busy')).toBe('true');
    expect([button('Ajustar').disabled, button('Descartar').disabled]).toEqual([true, true]);
    fireEvent.click(saving);
    await act(async () => finish('saved'));
    expect(gateway.decisions).toEqual([['p1', 'confirm']]);
    expect(await screen.findByText('Registrada')).toBeTruthy();
    expect((await screen.findByRole('link', { name: 'Abrir' })).getAttribute('href')).toBe('/diary?member=lia');
    expect(screen.queryByRole('button', { name: 'Registrar' })).toBeNull();
  });
  it('keeps the proposal when it is not saved, and saves the same one again', async () => {
    const gateway = new ScriptedGateway();
    gateway.resolution = Promise.resolve('failed');
    gateway.stored = showing(lunch(), NOT_LOGGED);
    await open(gateway, showing(lunch()));
    await click('Registrar');
    expect((await screen.findByRole('alert')).textContent).toContain('Não consegui registrar. Nada foi alterado.');
    expect(button('Registrar').disabled).toBe(false);
    gateway.resolution = Promise.resolve('saved');
    await click('Tentar de novo');
    expect(gateway.decisions).toEqual([['p1', 'confirm'], ['p1', 'confirm']]);
    expect(gateway.requests).toEqual([]);
  });
  it('asks again, and saves nothing, when it is the answer that failed', async () => {
    const [question, reply] = showing(lunch(), { type: 'notice', kind: 'error', messageKey: 'assistant.error.failed', retry: true }).messages;
    const gateway = await open(new ScriptedGateway(), { conversationId: 'c1', messages: [question!, { ...reply!, state: 'failed' }] });
    await click('Tentar de novo');
    expect(gateway.decisions).toEqual([]);
    expect(gateway.requests).toMatchObject([{ text: 'almocei arroz' }]);
  });
  it('does not save while an item has to be solved, and says which', async () => {
    await open(new ScriptedGateway(), showing(lunch({ saveEnabled: false, items: [{ title: 'Sal', flag: 'no_quantity' }, { title: 'Banana', flag: 'default_measure' }] })));
    expect(button('Registrar').disabled).toBe(true);
    expect(button('Ajustar').disabled).toBe(false);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['SalSem quantidade', 'BananaMedida padrão']);
  });
  it('says for whom it is and stresses the notice', async () => {
    await open(new ScriptedGateway(), showing(lunch({ target: { memberId: 'lia', displayName: 'Lia' }, noticeKey: 'assistant.proposal.restrictionNotice', noticeEmphasis: true })));
    expect(screen.getByText('Para Lia')).toBeTruthy();
    expect(screen.getByText('Contém um alérgeno marcado para este membro.').className).toContain('--emphasis');
  });
});

describe('RF-IA-PLANOS-001 Montar plano de treino', () => {
  it('[RF-IA-PLANOS-001] C05 Ajustar pelo botão: o foco vai ao campo, e a proposta antiga fica "Substituída"', async () => {
    const gateway = await open(new ScriptedGateway(), showing(plan()));
    await click('Ajustar');
    expect(document.activeElement).toBe(field());
    expect(field().placeholder).toBe('O que você quer mudar?');
    expect(gateway.decisions).toEqual([]);
    await send('tira o supino');
    expect(gateway.requests).toMatchObject([{ conversationId: 'c1', text: 'tira o supino' }]);
    expect(screen.getByText('Substituída')).toBeTruthy();
    expect(field().placeholder).toBe('Mensagem para o assistente');
    await gateway.say(STARTED, says('Tirei.'), DONE, 'end');
    expect(screen.queryByRole('button', { name: 'Salvar plano' })).toBeNull();
  });
  it('[RF-IA-PLANOS-001] C09 Proposta expira: sozinha na tela, com "Pedir de novo"', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const gateway = await open(new ScriptedGateway(), showing(plan({ expiresAt: inMinutes(1) })));
    expect(button('Salvar plano')).toBeTruthy();
    await act(async () => void vi.advanceTimersByTime(61_000));
    expect(screen.getByText('Esta proposta expirou')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Salvar plano' })).toBeNull();
    await click('Pedir de novo');
    expect(gateway.requests).toMatchObject([{ text: 'almocei arroz' }]);
  });
  it('[RF-IA-PLANOS-001] C09 Proposta expira: outro pedido, que não é ajuste dela', async () => {
    const gateway = await open(new ScriptedGateway(), showing(plan()));
    await send('quantos somos?');
    await gateway.say(STARTED, says('Três pessoas.'), DONE, 'end');
    expect(screen.getByText('Esta proposta expirou')).toBeTruthy();
    expect(screen.queryByText('Substituída')).toBeNull();
    expect(button('Pedir de novo')).toBeTruthy();
  });
  it('stays replaced when the answer brings the adjusted one', async () => {
    const gateway = await open(new ScriptedGateway(), showing(plan()));
    await send('tira o supino');
    await gateway.say(STARTED, { type: 'part.added', messageId: 'a1', partIndex: 0, part: plan({ pendingActionId: 'p2' }) }, DONE, 'end');
    expect(screen.getByText('Substituída')).toBeTruthy();
    expect(screen.queryByText('Esta proposta expirou')).toBeNull();
    expect(button('Salvar plano')).toBeTruthy();
  });
  it('shows the exercises and the notice, and is gone when discarded', async () => {
    const gateway = new ScriptedGateway();
    gateway.resolution = Promise.resolve('discarded');
    gateway.stored = showing(plan({ state: 'discarded' }));
    await open(gateway, showing(plan()));
    expect(screen.getByText('Supino reto · 4 × 8 a 10 · 90 s')).toBeTruthy();
    expect(screen.getByText(/^Esta é uma sugestão para você começar\./)).toBeTruthy();
    await click('Descartar');
    expect(gateway.decisions).toEqual([['p1', 'reject']]);
    await waitFor(() => expect(screen.getByText('Descartada')).toBeTruthy());
  });
});
