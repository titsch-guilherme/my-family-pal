// @vitest-environment jsdom
// Mocked cases of the menu made on request (RF-IA-CARDAPIO-001) and of the limit of tries (RF-IA-LIMITES-015).
import { act, fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AnswerEvent, MessagePart, NoticePart } from '../src/domain/conversation.ts';
import { button, DONE, open, says, send, STARTED } from './harness.tsx';

const MENU = {
  type: 'result_card',
  actionId: 'act-1',
  domain: 'nutrition',
  title: 'Cardápio da semana',
  meta: '14 a 20 de dezembro · Rascunho',
  link: { destination: 'nutrition.menu', entityId: '2026-12-14' },
} as const satisfies MessagePart;
const part = (partIndex: number, added: MessagePart): AnswerEvent => ({ type: 'part.added', messageId: 'a1', partIndex, part: added });
const fails = (notice: Omit<NoticePart, 'type'>): AnswerEvent => ({ type: 'message.failed', messageId: 'a1', notice: { type: 'notice', ...notice } });
const FAILED = fails({ kind: 'error', messageKey: 'assistant.error.failed', retry: true });
const TOO_MANY = fails({ kind: 'attempts', messageKey: 'assistant.attempts.title', retry: true });

describe('RF-IA-CARDAPIO-001 Gerar o cardápio da semana com pedidos', () => {
  it('[RF-IA-CARDAPIO-001] C04 Cartão do cardápio: a semana, "Rascunho" e "Revisar"; o pedido que não coube vem num aviso', async () => {
    const gateway = await open();
    await send('monta o cardápio da semana que vem sem peixe');
    const notApplied = { type: 'notice', kind: 'error', messageKey: 'assistant.menu.notApplied', params: { detail: 'Jantar de terça' } } as const;
    await gateway.say(STARTED, says('Gerei o cardápio.'), part(1, MENU), part(2, notApplied), DONE, 'end');
    expect(screen.getByText('14 a 20 de dezembro · Rascunho')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Revisar' }).getAttribute('href')).toBe('/menu?week=2026-12-14');
    expect(screen.queryByRole('link', { name: 'Abrir' })).toBeNull();
    // The menu was made: this is not an error.
    expect(screen.getByText('Não deu para atender: Jantar de terça')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('RF-IA-LIMITES-015 Limite de tentativas por pedido', () => {
  it('[RF-IA-LIMITES-015] C01 Erro temporário: depois da repetição do serviço, "Nada foi alterado" e "Tentar de novo"', async () => {
    const gateway = await open();
    await send('almocei arroz e feijão');
    await gateway.say(STARTED, FAILED, 'end');
    expect(within(screen.getByRole('alert')).getByText('Não consegui concluir. Nada foi alterado.')).toBeTruthy();
    expect(button('Tentar de novo').disabled).toBe(false);
  });
  it('[RF-IA-LIMITES-015] C02 Erro que não muda repetindo: diz que falta permissão, sem "Tentar de novo"', async () => {
    const gateway = await open();
    await send('convida o pedro');
    await gateway.say(STARTED, part(0, { type: 'notice', kind: 'permission', messageKey: 'assistant.error.permission' }), DONE, 'end');
    expect(within(screen.getByRole('alert')).getByText('Você não tem mais permissão para isso.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
  });
  it('[RF-IA-LIMITES-015] C03 A mesma ação duas vezes: um cartão só', async () => {
    const gateway = await open();
    await send('monta o cardápio');
    const saving: AnswerEvent = { type: 'tool.started', messageId: 'a1', statusKey: 'assistant.status.saving' };
    const saved: AnswerEvent = { type: 'tool.finished', messageId: 'a1', state: 'done' };
    await gateway.say(STARTED, saving, saved, part(0, MENU), saving, saved, part(0, MENU), DONE, 'end');
    expect(screen.getAllByText('Cardápio da semana')).toHaveLength(1);
  });
  it('[RF-IA-LIMITES-015] C04 Limite de passos atingido: o aviso, com os cartões do que foi feito', async () => {
    const gateway = await open();
    await send('monta o cardápio e registra o almoço de todo mundo');
    await gateway.say(STARTED, part(0, MENU), TOO_MANY, 'end');
    const notice = within(screen.getByRole('alert'));
    expect(notice.getByText('Não consegui concluir depois de algumas tentativas.')).toBeTruthy();
    expect(notice.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Revisar' })).toBeTruthy();
  });
  it('[RF-IA-LIMITES-015] C05 Proposta que não fecha: nada foi salvo, e nenhum cartão de proposta', async () => {
    const gateway = await open();
    await send('monta um treino');
    await gateway.say(STARTED, fails({ kind: 'attempts', messageKey: 'assistant.attempts.proposal', retry: true }), 'end');
    expect(within(screen.getByRole('alert')).getByText('Não consegui montar a proposta. Nada foi salvo.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Salvar plano' })).toBeNull();
  });
  it('[RF-IA-LIMITES-015] C06 Tentar de novo é um pedido novo', async () => {
    const gateway = await open();
    await send('monta o cardápio');
    await gateway.say(STARTED, TOO_MANY, 'end');
    await act(async () => void fireEvent.click(button('Tentar de novo')));
    expect(gateway.requests.map(({ text }) => text)).toEqual(['monta o cardápio', 'monta o cardápio']);
    expect(gateway.requests[1]?.clientMessageId).not.toBe(gateway.requests[0]?.clientMessageId);
  });
  it('[RF-IA-LIMITES-015] C07 Sem repetição escondida: sem um toque, nada é pedido outra vez', async () => {
    vi.useFakeTimers();
    const gateway = await open();
    await send('monta o cardápio');
    await act(async () => {
      void gateway.say(STARTED, FAILED, 'end');
      await vi.advanceTimersByTimeAsync(10 * 60_000);
    });
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(gateway.requests).toHaveLength(1);
  });
});
