// @vitest-environment jsdom
// Mocked cases of the Assistente screen (04-assistente-ia, conversacao) in the web-app.
import { TO_ASSISTANT_FIELD } from '@mfp/web-navigation';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NotInFamilyError } from '../src/domain/assistant-gateway.ts';
import { button, DONE, field, open, refuse, says, ScriptedGateway, send, setOnline, START, STARTED, write } from './harness.tsx';

describe('RF-IA-CONVERSA-001 Acesso ao assistente', () => {
  it('[RF-IA-CONVERSA-001] C01 Abrir o assistente: pergunta, sugestões, campo e em nome de quem', async () => {
    await open();
    expect(await screen.findByText('Em nome de Guilherme')).toBeTruthy();
    expect(screen.getByText('Como posso ajudar hoje?')).toBeTruthy();
    expect(button('Criar um treino')).toBeTruthy();
    expect(field().disabled).toBe(false);
  });
  it('[RF-IA-CONVERSA-001] C02 Sem sessão ou sem família: vai para a entrada do app, que leva cada um ao seu lugar', async () => {
    vi.useFakeTimers();
    await open(new ScriptedGateway(new NotInFamilyError()));
    await act(() => vi.advanceTimersByTimeAsync(8_000));
    expect(screen.getByText('Entrada do app')).toBeTruthy();
  });
});

describe('RF-INI-RESUMO-005 Atalho para o assistente', () => {
  it('[RF-INI-RESUMO-005] C01 Abrir o assistente pelo Início: com o foco no campo, sem enviar nada', async () => {
    const gateway = await open(undefined, undefined, undefined, undefined, undefined, undefined, TO_ASSISTANT_FIELD);
    expect(document.activeElement).toBe(field());
    expect(gateway.requests).toEqual([]);
  });
  it('[RF-INI-RESUMO-005] pela navegação, o foco não vai para o campo', async () => {
    await open();
    expect(document.activeElement).not.toBe(field());
  });
});

describe('RF-IA-CONVERSA-006 Sugestões iniciais conforme permissões', () => {
  it('[RF-IA-CONVERSA-006] C01 Sugestões para administrador incluem "Convidar alguém"', async () => {
    await open();
    expect(await screen.findByRole('button', { name: 'Convidar alguém' })).toBeTruthy();
  });
  it('[RF-IA-CONVERSA-006] C02 Sugestões para membro: só as que o serviço mandou, e nenhuma que o app não conheça', async () => {
    await open(new ScriptedGateway({ ...START, suggestions: ['logWeight', 'somethingNew'] }));
    expect(await screen.findByRole('button', { name: 'Registrar meu peso' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Convidar alguém' })).toBeNull();
    expect(screen.queryByText('somethingNew')).toBeNull();
  });
  it('[RF-IA-CONVERSA-006] C04 Tocar em uma sugestão envia o texto dela como pedido', async () => {
    const gateway = await open();
    await act(async () => void fireEvent.click(await screen.findByRole('button', { name: 'Convidar alguém' })));
    expect(gateway.requests).toMatchObject([{ text: 'Convidar alguém', suggestionId: 'invite', locale: 'pt-BR' }]);
    expect(within(screen.getByRole('log')).getByText('Convidar alguém')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Criar um treino' })).toBeNull();
  });
});

describe('RF-IA-CONVERSA-008 Falha ao executar', () => {
  it('[RF-IA-CONVERSA-008] C01 Erro do serviço: a mensagem do catálogo e "Tentar de novo", que pede outra vez no lugar da que falhou', async () => {
    const gateway = await open();
    await send('registra meu peso');
    await gateway.say(STARTED, { type: 'message.failed', messageId: 'a1', notice: { type: 'notice', kind: 'error', messageKey: 'assistant.error.failed', retry: true } }, 'end');
    expect(within(screen.getByRole('alert')).getByText('Não consegui concluir. Nada foi alterado.')).toBeTruthy();
    await act(async () => void fireEvent.click(button('Tentar de novo')));
    expect(gateway.requests.map((request) => request.text)).toEqual(['registra meu peso', 'registra meu peso']);
    // The failed answer already exists on the service: the same id would only repeat it.
    expect(gateway.requests[1]?.clientMessageId).not.toBe(gateway.requests[0]?.clientMessageId);
    expect(screen.getAllByText('registra meu peso')).toHaveLength(1);
    expect(screen.queryByRole('alert')).toBeNull();
    // The service answers in the place of the attempt that failed.
    await gateway.say(STARTED, { type: 'text.delta', messageId: 'a1', partIndex: 0, delta: 'Registrado.' }, DONE, 'end');
    expect(screen.getByText('Registrado.')).toBeTruthy();
    expect(screen.getAllByText('registra meu peso')).toHaveLength(1);
  });
});

describe('RF-IA-CONVERSA-011 Resposta em tempo real, com opção de parar', () => {
  it('[RF-IA-CONVERSA-011] C01 Pensando: o pedido aparece na hora', async () => {
    await open();
    await send('quais receitas temos?');
    expect(screen.getByText('quais receitas temos?')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Pensando…');
    expect(field().value).toBe('');
  });
  it('[RF-IA-CONVERSA-011] C02 Consultando e salvando', async () => {
    const gateway = await open();
    await send('quais receitas temos?');
    await gateway.say(STARTED, { type: 'tool.started', messageId: 'a1', statusKey: 'assistant.status.reading' });
    expect(screen.getByRole('status').textContent).toBe('Consultando seus dados…');
    await gateway.say({ type: 'tool.finished', messageId: 'a1', state: 'done' }, { type: 'tool.started', messageId: 'a1', statusKey: 'assistant.status.saving' });
    expect(screen.getByRole('status').textContent).toBe('Salvando…');
  });
  it('[RF-IA-CONVERSA-011] C03 Texto chegando: aos poucos, com "Parar" no lugar de "Enviar"', async () => {
    const gateway = await open();
    await send('quais receitas temos?');
    await gateway.say(STARTED, says('Vocês têm '));
    expect(screen.getByText('Vocês têm')).toBeTruthy();
    expect(button('Parar')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Enviar' })).toBeNull();
    await gateway.say(says('3 receitas.'), DONE, 'end');
    expect(screen.getByText('Vocês têm 3 receitas.')).toBeTruthy();
    expect(button('Enviar')).toBeTruthy();
  });
  it('[RF-IA-CONVERSA-011] C04 Parar a resposta: o texto fica onde está, e o serviço é avisado', async () => {
    const gateway = await open();
    await send('quais receitas temos?');
    await gateway.say(STARTED, says('Vocês têm'));
    await act(async () => void fireEvent.click(button('Parar')));
    expect(gateway.stopped).toEqual(['a1']);
    expect(screen.getByText('Resposta interrompida')).toBeTruthy();
    await gateway.say(says(' 3 receitas.'));
    expect(screen.queryByText(/3 receitas/)).toBeNull();
  });
  it('[RF-IA-CONVERSA-011] C06 Um pedido de cada vez: dá para escrever, mas não enviar', async () => {
    const gateway = await open();
    await send('primeiro');
    await gateway.say(STARTED, says('Oi'));
    write('segundo');
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(gateway.requests).toHaveLength(1);
    expect(field().value).toBe('segundo');
    await gateway.say(DONE, 'end');
    await act(async () => void fireEvent.keyDown(field(), { key: 'Enter' }));
    expect(gateway.requests.map((request) => request.text)).toEqual(['primeiro', 'segundo']);
  });
  it('[RF-IA-CONVERSA-011] C07 Leitor de tela: o balão só é anunciado quando termina, com quem disse', async () => {
    const gateway = await open();
    await send('oi');
    await gateway.say(STARTED, says('Olá'));
    const bubble = screen.getByText('Olá').closest('.mfp-chat-bubble')!;
    expect(bubble.getAttribute('aria-busy')).toBe('true');
    expect(within(bubble as HTMLElement).getByText('Assistente disse')).toBeTruthy();
    await gateway.say(DONE, 'end');
    expect(bubble.getAttribute('aria-busy')).toBeNull();
  });
  it('the keyboard focus goes to the field when "Parar" stops being there', async () => {
    const gateway = await open();
    await send('oi');
    await gateway.say(STARTED, says('Olá'));
    button('Parar').focus();
    await gateway.say(DONE, 'end');
    expect(document.activeElement).toBe(field());
  });
});

describe('RF-IA-CONVERSA-012 Limite de uso atingido e assistente indisponível', () => {
  it('[RF-IA-CONVERSA-012] C01 Limite do mês atingido: aviso com a data, campo desativado e conversa visível', async () => {
    await open(new ScriptedGateway({ ...START, availability: 'limit_reached', suggestions: [], limitResetsOn: '2027-01-01' }), {
      conversationId: 'c1',
      messages: [{ messageId: 'm1', role: 'user', state: 'complete', parts: [{ type: 'text', text: 'pedido antigo' }] }],
    });
    expect(await screen.findByText('Limite do mês atingido')).toBeTruthy();
    expect(screen.getByText('O assistente volta em 1º de janeiro. As telas do app continuam funcionando.')).toBeTruthy();
    expect(field().disabled).toBe(true);
    expect(screen.getByText('pedido antigo')).toBeTruthy();
  });
  it('[RF-IA-CONVERSA-012] C02 Limite atingido no meio de uma conversa: o pedido seguinte recebe o aviso', async () => {
    const gateway = await open();
    await send('primeiro');
    await gateway.say(STARTED, says('Pronto.'), DONE, 'end');
    gateway.startAnswer = { ...START, availability: 'limit_reached', suggestions: [], limitResetsOn: '2027-01-01' };
    await send('segundo');
    await gateway.say(refuse({ kind: 'limit', messageKey: 'assistant.limit.title', params: { date: '2027-01-01' } }), 'end');
    expect(screen.getByText('Pronto.')).toBeTruthy();
    expect(within(screen.getByRole('alert')).getByText('Limite do mês atingido')).toBeTruthy();
    await waitFor(() => expect(field().disabled).toBe(true));
  });
  it('[RF-IA-CONVERSA-012] C03 Muitos pedidos em pouco tempo', async () => {
    const gateway = await open();
    await send('oi');
    await gateway.say(refuse({ kind: 'limit', messageKey: 'assistant.error.rate' }), 'end');
    expect(screen.getByText('Muitos pedidos em pouco tempo. Tente de novo em instantes.')).toBeTruthy();
    expect(field().disabled).toBe(false);
  });
  it('[RF-IA-CONVERSA-012] C04 Assistente indisponível: "Tentar de novo" manda o mesmo pedido, sem repetir a mensagem', async () => {
    const gateway = await open();
    await send('oi');
    await gateway.say(refuse({ kind: 'unavailable', messageKey: 'assistant.unavailable.title', retry: true }), 'end');
    expect(screen.getByText('Assistente indisponível no momento')).toBeTruthy();
    await act(async () => void fireEvent.click(button('Tentar de novo')));
    expect(gateway.requests[1]?.clientMessageId).toBe(gateway.requests[0]?.clientMessageId);
    expect(screen.getAllByText('oi')).toHaveLength(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('[RF-IA-CONVERSA-012] C05 Mensagem longa demais: contador e envio desativado', async () => {
    await open();
    write('a'.repeat(2000));
    expect(button('Enviar').disabled).toBe(false);
    write('a'.repeat(2140));
    expect(screen.getByText('2.140 de 2.000 caracteres')).toBeTruthy();
    expect(button('Enviar').disabled).toBe(true);
  });
});

describe('RF-IA-CONVERSA-013 Sem conexão', () => {
  it('[RF-IA-CONVERSA-013] C01 Abrir sem conexão: aviso, e a conversa carregada continua legível', async () => {
    await setOnline(false);
    await open(new ScriptedGateway(), { conversationId: 'c1', messages: [{ messageId: 'm1', role: 'user', state: 'complete', parts: [{ type: 'text', text: 'pedido antigo' }] }] });
    expect(screen.getByText('Sem conexão. O assistente precisa de internet.')).toBeTruthy();
    expect(screen.getByText('pedido antigo')).toBeTruthy();
    expect(field().disabled).toBe(true);
    await setOnline(true);
    expect(field().disabled).toBe(false);
  });
  it('[RF-IA-CONVERSA-013] C02 Enviar sem conexão: "Não enviada", e só o toque envia de novo', async () => {
    const gateway = await open();
    write('o que tem hoje?');
    await setOnline(false);
    expect(field().disabled).toBe(false);
    await send('o que tem hoje?');
    await gateway.say(new TypeError('Failed to fetch'));
    expect(screen.getByText('Não enviada')).toBeTruthy();
    await setOnline(true);
    expect(gateway.requests).toHaveLength(1);
    await act(async () => void fireEvent.click(button('Tentar de novo')));
    expect(gateway.requests[1]?.clientMessageId).toBe(gateway.requests[0]?.clientMessageId);
    expect(screen.queryByText('Não enviada')).toBeNull();
  });
  it('[RF-IA-CONVERSA-013] C03 Conexão cai durante a resposta: o texto fica, e a conversa volta do serviço', async () => {
    const gateway = await open();
    await send('cria o treino');
    await gateway.say(STARTED, says('Criei o'));
    await setOnline(false);
    await gateway.say(new TypeError('network error'));
    expect(screen.getByText('Criei o')).toBeTruthy();
    expect(screen.getByText('Resposta interrompida')).toBeTruthy();
    expect(gateway.reads).toBe(0);
    gateway.stored = {
      conversationId: 'c1',
      messages: [
        { messageId: 's1', role: 'user', state: 'complete', parts: [{ type: 'text', text: 'cria o treino' }] },
        {
          messageId: 'a1',
          role: 'assistant',
          state: 'complete',
          parts: [
            { type: 'text', text: 'Criei o treino.' },
            { type: 'result_card', actionId: 'x', domain: 'health', title: 'Treino de segunda', link: { destination: 'health.workout', entityId: 'w1' } },
          ],
        },
      ],
    };
    await setOnline(true);
    expect(await screen.findByText('Criei o treino.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Abrir' }).getAttribute('href')).toBe('/workouts/w1');
    expect(screen.queryByText('Resposta interrompida')).toBeNull();
    expect(gateway.reads).toBe(1);
  });
});

describe('RF-IA-CONVERSA-018 Assistente pausado pela equipe', () => {
  it('[RF-IA-CONVERSA-018] C01 Pausado com data para voltar', async () => {
    await open(new ScriptedGateway({ ...START, availability: 'paused', suggestions: [], pausedUntil: '2026-12-20' }));
    expect(await screen.findByText('Assistente pausado')).toBeTruthy();
    expect(screen.getByText('O assistente volta em 20/12. As telas do app continuam funcionando.')).toBeTruthy();
    expect(field().disabled).toBe(true);
  });
  it('[RF-IA-CONVERSA-018] C02 Pausado sem data: o contato', async () => {
    await open(new ScriptedGateway({ ...START, availability: 'paused', suggestions: [] }));
    expect(await screen.findByText('As telas do app continuam funcionando. Dúvidas: support@my-family-pal.com')).toBeTruthy();
  });
  it('[RF-IA-CONVERSA-018] C04 Pausa no meio de uma conversa: o pedido seguinte recebe o aviso', async () => {
    const gateway = await open();
    gateway.startAnswer = { ...START, availability: 'paused', suggestions: [] };
    await send('oi');
    await gateway.say(refuse({ kind: 'unavailable', messageKey: 'assistant.paused.title' }), 'end');
    expect(within(screen.getByRole('alert')).getByText('Assistente pausado')).toBeTruthy();
    await waitFor(() => expect(field().disabled).toBe(true));
  });
  it('[RF-IA-CONVERSA-018] C05 Fim da pausa: o campo volta sem reabrir o app', async () => {
    vi.useFakeTimers();
    const gateway = await open(new ScriptedGateway({ ...START, availability: 'paused', suggestions: [] }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(field().disabled).toBe(true);
    gateway.startAnswer = START;
    await act(() => vi.advanceTimersByTimeAsync(61_000));
    expect(screen.queryByText('Assistente pausado')).toBeNull();
    await send('oi');
    expect(gateway.requests).toHaveLength(1);
  });
});

describe('RF-IA-LIMITES-010 Permissões atuais a cada pedido', () => {
  it('[RF-IA-LIMITES-010] C01 Usuário removido com conversa aberta: o pedido é recusado e o app diz que saiu da família', async () => {
    const gateway = await open();
    vi.useFakeTimers();
    gateway.startAnswer = new NotInFamilyError();
    await send('quais receitas temos?');
    await act(async () => {
      void gateway.say(new Error('403'));
      await vi.advanceTimersByTimeAsync(8_000);
    });
    // "Você não faz mais parte da família…" is shown by the entry of the app (module 01).
    expect(screen.getByText('Entrada do app')).toBeTruthy();
  });
});

describe('RF-IA-LIMITES-014 Limites em temas de saúde', () => {
  it('[RF-IA-LIMITES-014] C02 Aviso de emergência: antes da resposta, e também quando o pedido é recusado', async () => {
    const emergency = { type: 'part.added', messageId: 'a1', partIndex: 0, part: { type: 'notice', kind: 'safety', messageKey: 'assistant.safety.emergency' } } as const;
    const text = 'Se for uma emergência, procure atendimento médico agora.';
    const gateway = await open();
    await send('estou com dor no peito quando corro, o que eu faço?');
    await gateway.say(STARTED, emergency, { type: 'text.delta', messageId: 'a1', partIndex: 1, delta: 'Não posso avaliar sintomas.' }, DONE, 'end');
    const notice = screen.getByText(text);
    expect(notice.compareDocumentPosition(screen.getByText('Não posso avaliar sintomas.')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await send('e a dor voltou agora');
    await gateway.say({ ...emergency, messageId: 'a2' }, { type: 'message.failed', messageId: 'a2', notice: { type: 'notice', kind: 'limit', messageKey: 'assistant.error.rate' } }, 'end');
    expect(screen.getAllByText(text)).toHaveLength(2);
    expect(screen.getByText('Muitos pedidos em pouco tempo. Tente de novo em instantes.')).toBeTruthy();
  });
});

describe('Outra família', () => {
  it('opens again for who was removed and has joined another family since', async () => {
    vi.useFakeTimers();
    const gateway = await open();
    gateway.startAnswer = new NotInFamilyError();
    await send('oi');
    await act(async () => {
      void gateway.say(new Error('403'));
      await vi.advanceTimersByTimeAsync(8_000);
    });
    expect(screen.getByText('Entrada do app')).toBeTruthy();
    gateway.startAnswer = START;
    await act(async () => void fireEvent.click(screen.getByRole('link', { name: 'Assistente' })));
    await act(() => vi.advanceTimersByTimeAsync(8_000));
    expect(screen.queryByText('Entrada do app')).toBeNull();
    expect(field().disabled).toBe(false);
  });
});

describe('Nova conversa', () => {
  it('starts empty again, with the suggestions', async () => {
    const gateway = await open();
    await send('oi');
    await gateway.say(STARTED, says('Olá'), DONE, 'end');
    await act(async () => void fireEvent.click(button('Nova conversa')));
    expect(screen.getByText('Como posso ajudar hoje?')).toBeTruthy();
    expect(button('Convidar alguém')).toBeTruthy();
    await send('de novo');
    expect(gateway.requests[1]?.conversationId).toBeUndefined();
  });
});
