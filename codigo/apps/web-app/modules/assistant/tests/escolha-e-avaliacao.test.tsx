// @vitest-environment jsdom
// Mocked cases of the questions with buttons (RF-IA-CONVERSA-004) and of the rating (RF-IA-CONVERSA-017).
import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Conversation, MessagePart } from '../src/domain/conversation.ts';
import { button, DONE, open, says, ScriptedGateway, send, setOnline, STARTED } from './harness.tsx';

const showing = (...parts: readonly MessagePart[]): Conversation => ({
  conversationId: 'c1',
  messages: [
    { messageId: 'q', role: 'user', state: 'complete', parts: [{ type: 'text', text: 'treinos do Pedro' }] },
    { messageId: 'a', role: 'assistant', state: 'complete', parts },
  ],
});
const answer = showing({ type: 'text', text: 'Pronto.' });
const click = (name: string) => act(async () => void fireEvent.click(button(name)));
const pressed = (name: string) => button(name).getAttribute('aria-pressed');

const PEDROS: MessagePart = {
  type: 'choice',
  choiceId: 'ch',
  options: [
    { optionId: 'm1', label: 'Pedro · Administrador' },
    { optionId: 'm2', label: 'Pedro · Dependente' },
  ],
};

describe('RF-IA-CONVERSA-004 Referência a membros por nome e desambiguação', () => {
  it('[RF-IA-CONVERSA-004] C03 Escolha por botão', async () => {
    const gateway = await open(new ScriptedGateway(), showing({ type: 'text', text: 'Qual Pedro?' }, PEDROS));
    await click('Pedro · Dependente');
    expect(gateway.requests).toMatchObject([{ choice: { choiceId: 'ch', optionId: 'm2' }, text: 'Pedro · Dependente' }]);
    // The answer can no longer change: it is in the conversation.
    expect(pressed('Pedro · Dependente')).toBe('true');
    expect(button('Pedro · Administrador').disabled).toBe(true);
    await gateway.say(STARTED, says('Dois treinos.'), DONE, 'end');
    expect(screen.getByText('Dois treinos.')).toBeTruthy();
  });

  it('is still a touch when it is sent again, and is over when something else is asked', async () => {
    const gateway = await open(new ScriptedGateway(), showing(PEDROS));
    await click('Pedro · Dependente');
    await gateway.say(new Error('offline'));
    await click('Tentar de novo');
    const [first, again] = gateway.requests;
    expect(again).toEqual(first);
    await gateway.say('end');
  });

  it('leaves the buttons behind when the person writes something else', async () => {
    const gateway = await open(new ScriptedGateway(), showing(PEDROS));
    await send('deixa pra lá');
    await gateway.say(STARTED, says('Certo.'), DONE, 'end');
    expect(button('Pedro · Dependente').disabled).toBe(true);
  });
});

describe('RF-IA-CONVERSA-017 Avaliar a resposta', () => {
  it('[RF-IA-CONVERSA-017] C01 Avaliar', async () => {
    const gateway = await open(new ScriptedGateway(), answer);
    await click('Ajudou');
    expect(pressed('Ajudou')).toBe('true');
    expect(screen.getByText('Obrigado pelo retorno.')).toBeTruthy();
    expect(gateway.ratings).toEqual([['a', { rating: 'helped' }]]);
  });

  it('[RF-IA-CONVERSA-017] C02 Não ajudou', async () => {
    const gateway = await open(new ScriptedGateway(), answer);
    await click('Não ajudou');
    const reasons = ['Não entendeu o pedido', 'Informação errada', 'Fez algo que não pedi', 'Outro'];
    expect(reasons.map(pressed)).toEqual(['false', 'false', 'false', 'false']);
    const share = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Enviar esta conversa para a equipe analisar' });
    expect(share.checked).toBe(false);
    await click('Informação errada');
    fireEvent.click(share);
    const [sendIt] = screen.getAllByRole('button', { name: 'Enviar' });
    await act(async () => void fireEvent.click(sendIt!));
    expect(gateway.ratings.at(-1)).toEqual(['a', { rating: 'not_helped', reason: 'wrong_information', shareConversation: true }]);
    expect(screen.queryByText('O que aconteceu?')).toBeNull();
    expect(document.activeElement?.textContent).toBe('Obrigado pelo retorno.');
  });

  it('[RF-IA-CONVERSA-017] C03 Sem enviar a conversa', async () => {
    const gateway = await open(new ScriptedGateway(), answer);
    await click('Não ajudou');
    // The mark alone is already the rating.
    expect(gateway.ratings).toEqual([['a', { rating: 'not_helped' }]]);
    await act(async () => void fireEvent.click(screen.getAllByRole('button', { name: 'Enviar' })[0]!));
    expect(gateway.ratings.at(-1)).toEqual(['a', { rating: 'not_helped', shareConversation: false }]);
  });

  it('[RF-IA-CONVERSA-017] C04 Trocar ou retirar', async () => {
    const gateway = await open(new ScriptedGateway(), answer);
    await click('Ajudou');
    await click('Não ajudou');
    expect([pressed('Ajudou'), pressed('Não ajudou')]).toEqual(['false', 'true']);
    await click('Não ajudou');
    expect(pressed('Não ajudou')).toBe('false');
    expect(screen.queryByText('O que aconteceu?')).toBeNull();
    expect(gateway.ratings.at(-1)).toEqual(['a', {}]);
  });

  it('[RF-IA-CONVERSA-017] C05 Sem obrigação', async () => {
    const gateway = await open(new ScriptedGateway(), answer);
    await send('e amanhã?');
    // Only the last answer, once it is over, has the buttons.
    expect(screen.queryByRole('group', { name: 'Avaliar esta resposta' })).toBeNull();
    await gateway.say(STARTED, says('Nada.'), DONE, 'end');
    expect(screen.getAllByRole('group', { name: 'Avaliar esta resposta' })).toHaveLength(1);
    expect(gateway.ratings).toEqual([]);
  });

  it('does not thank for a reason that did not arrive, and keeps it to be sent again', async () => {
    const gateway = await open(new ScriptedGateway(), answer);
    await click('Não ajudou');
    await click('Informação errada');
    gateway.rateResult = () => Promise.reject(new Error('500'));
    const sendReason = () => act(async () => void fireEvent.click(screen.getAllByRole('button', { name: 'Enviar' })[0]!));
    await sendReason();
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByText('Obrigado pelo retorno.')).toBeNull();
    expect(pressed('Informação errada')).toBe('true');
    gateway.rateResult = () => Promise.resolve();
    await sendReason();
    expect(gateway.ratings.at(-1)).toEqual(['a', { rating: 'not_helped', reason: 'wrong_information', shareConversation: false }]);
    expect(screen.getByText('Obrigado pelo retorno.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('goes back and says so when the rating does not arrive, and waits for the connection', async () => {
    const gateway = new ScriptedGateway();
    gateway.rateResult = () => Promise.reject(new Error('500'));
    await open(gateway, answer);
    await click('Ajudou');
    expect(pressed('Ajudou')).toBe('false');
    expect(screen.getByRole('alert')).toBeTruthy();
    await setOnline(false);
    expect(button('Ajudou').disabled).toBe(true);
  });
});
