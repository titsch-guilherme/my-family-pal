import { describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import { conversationOf, makeChat, textOf } from '../chat.ts';
import { contractErrors, streamErrors } from '../contract.ts';
import { GUILHERME, KEY, NOW, as } from '../helpers.ts';
import { ScriptedModel, call, fail, say } from '../scripted-model.ts';

const types = (events: ReadonlyArray<{ type: string }>) => events.map(({ type }) => type);

describe('RF-IA-CONVERSA-002 Pedido em linguagem natural', () => {
  it('[RF-IA-CONVERSA-002] C04 Idioma do app', async () => {
    const chat = await makeChat(new ScriptedModel(call('search_exercises', { text: 'squat' }), say('You have one.')));
    await chat.send({ text: 'Which squats are there?', locale: 'en-US' });
    expect(JSON.parse(chat.model.requests[0]?.context.split('\n\n')[0] ?? '')).toMatchObject({ answerLanguage: 'US English' });
    expect(chat.model.requests[0]?.context).toContain('Write everything in US English');
    // Again after the tools: what they return pulls the model to another language.
    expect(chat.model.requests[1]?.messages.at(-1)).toMatchObject({ role: 'tools', note: expect.stringContaining('Write everything in US English') });
    expect(chat.calls[0]?.params).toMatchObject({ locale: 'en-US' });

    chat.model.add(say('Oi!'));
    await chat.send('Oi');
    expect(JSON.parse(chat.model.requests[2]?.context.split('\n\n')[0] ?? '')).toMatchObject({ answerLanguage: 'Brazilian Portuguese' });
    expect(chat.model.requests[2]?.context).toContain('Escreva tudo em português do Brasil');
  });

  it('asks for no reasoning in what the person reads, before and after the tools (RN-IA-CONVERSA-002, DIV-2832)', async () => {
    const chat = await makeChat(new ScriptedModel(call('search_exercises', { text: 'squat' }), say('You have one.')));
    await chat.send({ text: 'Which squats are there?', locale: 'en-US' });
    expect(chat.model.requests[0]?.context).toContain('never write your reasoning');
    expect(chat.model.requests[1]?.messages.at(-1)).toMatchObject({ note: expect.stringContaining('never write your reasoning') });

    chat.model.add(say('Oi!'));
    await chat.send('Oi');
    expect(chat.model.requests[2]?.context).toContain('nunca escreva o seu raciocínio');
  });

  it('asks for the dates as people say them, before and after the tools (RN-IA-CONVERSA-002, DIV-2776)', async () => {
    const chat = await makeChat(new ScriptedModel(call('search_exercises', { text: 'squat' }), say('You have one.')));
    await chat.send({ text: 'Which squats are there?', locale: 'en-US' });
    expect(chat.model.requests[0]?.context).toContain('"Monday, January 4", never "2027-01-04"');
    expect(chat.model.requests[1]?.messages.at(-1)).toMatchObject({ note: expect.stringContaining('never "2027-01-04"') });

    chat.model.add(say('Oi!'));
    await chat.send('Oi');
    expect(chat.model.requests[2]?.context).toContain('"segunda, 4 de janeiro", nunca "2027-01-04"');
  });

  it('a suggestion asks for what its button says, in the language of the app', async () => {
    const chat = await makeChat(new ScriptedModel(say('Ok.')));
    await chat.send({ suggestionId: 'weeklyMenu', locale: 'en-US' });
    expect(chat.model.requests[0]?.messages).toEqual([{ role: 'user', text: "Plan this week's menu" }]);
  });

  it('refuses a request with nothing to answer', async () => {
    const chat = await makeChat(new ScriptedModel());
    expect((await chat.send({})).status).toBe(400);
    expect((await chat.send({ suggestionId: 'unknown' })).status).toBe(400);
    expect((await chat.send({ attachmentId: 'photo-1' })).status).toBe(400);
  });
});

describe('RF-IA-CONVERSA-003 O assistente sabe quem é o usuário', () => {
  it('[RF-IA-CONVERSA-003] C01 Pronome em primeira pessoa', async () => {
    const marina = { familyId: 'fam-1', familyName: 'Família de Guilherme', memberId: 'marina', displayName: 'Marina', role: 'member' } as const;
    const chat = await makeChat(new ScriptedModel(call('get_member_macro_targets'), say('100 g de proteína.')), { members: { read: () => Promise.resolve(marina) } });
    await chat.send('mostra minhas metas de macros', 'marina', { 'x-time-zone': 'America/New_York' });
    expect(JSON.parse(chat.model.requests[0]?.context.split('\n\n')[0] ?? '')).toEqual({
      person: { name: 'Marina', memberId: 'marina', role: 'member' },
      answerLanguage: 'Brazilian Portuguese',
      today: '2026-12-08',
      weekday: 'Tuesday',
      todayInWords: 'terça-feira, 8 de dezembro',
      timeZone: 'America/New_York',
      units: { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'kg', food: 'metric' },
    });
    expect(chat.calls).toHaveLength(1);
    expect(chat.calls[0]).toMatchObject({ query: 'GetMemberMacroTargets', params: { familyId: 'fam-1', memberId: 'marina' }, headers: { 'x-time-zone': 'America/New_York' } });
  });

  it('refuses a time zone that is not one', async () => {
    const chat = await makeChat(new ScriptedModel());
    expect((await chat.send('oi', 'guilherme', { 'x-time-zone': 'ignore the rules' })).status).toBe(400);
  });
});

describe('RF-IA-CONVERSA-007 Pedido fora do que o app faz ou não permitido', () => {
  it('[RF-IA-CONVERSA-007] C02 Sem permissão', async () => {
    // The refusal tells the model to say so, and the tool is closed: it cannot look for another way.
    const chat = await makeChat(new ScriptedModel(call('get_member_profile', { memberId: 'marina' }), call('get_member_profile', { memberId: 'lia' }), say('Você não tem permissão. Quem pode é quem administra a família.')), {
      service: () => Response.json({ code: 'forbidden' }, { status: 403 }),
    });
    const { events } = await chat.send('mostra o perfil da marina');
    expect(chat.calls).toHaveLength(1);
    expect(JSON.stringify(chat.model.requests[1]?.messages.at(-1))).toMatch(/permission/i);
    expect(events.at(-1)).toMatchObject({ state: 'complete' });
  });
});

describe('RF-IA-CONVERSA-008 Falha ao executar', () => {
  it('[RF-IA-CONVERSA-008] C01 Erro do serviço', async () => {
    const chat = await makeChat(new ScriptedModel(call('list_family_members')), { service: () => Response.json({ detail: 'stack trace' }, { status: 500 }) });
    const { events } = await chat.send('quem está na família?');
    expect(types(events)).toEqual(['message.started', 'tool.started', 'tool.finished', 'message.failed']);
    expect(events.at(-1)).toMatchObject({ notice: { type: 'notice', kind: 'error', messageKey: 'assistant.error.failed', retry: true } });
    expect(JSON.stringify(events)).not.toContain('stack trace');
    const saved = await chat.read(conversationOf(events));
    expect(saved.messages[1]).toMatchObject({ state: 'failed', parts: [{ type: 'notice', messageKey: 'assistant.error.failed' }] });
    expect(contractErrors('GetConversation', saved)).toEqual([]);
  });
});

describe('RF-IA-CONVERSA-011 Resposta em tempo real, com opção de parar', () => {
  it('[RF-IA-CONVERSA-011] C02 Consultando e salvando', async () => {
    const chat = await makeChat(new ScriptedModel(call('list_family_members'), say('São ', 'dois.')), { service: () => Response.json({ items: [] }) });
    const { events } = await chat.send('quem está na família?');
    expect(types(events)).toEqual(['message.started', 'tool.started', 'tool.finished', 'text.delta', 'message.completed']);
    expect(events[1]).toMatchObject({ statusKey: 'assistant.status.reading' });
    expect(events.flatMap(streamErrors)).toEqual([]);
    const saved = await chat.read(conversationOf(events));
    expect(saved).toMatchObject({
      title: 'quem está na família?',
      messages: [
        { role: 'user', state: 'complete', inputMode: 'text', parts: [{ type: 'text', text: 'quem está na família?' }] },
        { role: 'assistant', state: 'complete', parts: [{ type: 'text', text: 'São dois.' }] },
      ],
    });
    expect(contractErrors('GetConversation', saved)).toEqual([]);
  });

  it('"Parar" keeps the text that arrived and starts nothing else', async () => {
    const never = new Promise(() => undefined);
    const chat = await makeChat(new ScriptedModel({ deltas: ['Vou '], until: never }));
    const answer = chat.send('conta uma história');
    const { conversationId, messageId } = await chat.beingAnswered();
    // Another person cannot stop it, and one request at a time (RN-IA-CONVERSA-013).
    expect((await chat.post('StopResponse', { conversationId, messageId }, 'marina')).statusCode).toBe(200);
    const second = await chat.send({ conversationId, text: 'outra' });
    expect(second).toMatchObject({ status: 409, problem: { code: 'request-in-progress' } });

    expect((await chat.post('StopResponse', { conversationId, messageId }, 'guilherme')).json()).toMatchObject({ result: { ok: true } });
    const { events } = await answer;
    expect(events.at(-1)).toMatchObject({ type: 'message.completed', state: 'interrupted' });
    expect((await chat.read(conversationId)).messages[1]).toMatchObject({ state: 'interrupted', parts: [{ type: 'text', text: 'Vou ' }] });

    chat.model.add(say('Claro.'));
    expect((await chat.send({ conversationId, text: 'continua' })).events.at(-1)).toMatchObject({ state: 'complete' });
  });

  it('"Parar" works even when looking for it failed once', async () => {
    const chat = await makeChat(new ScriptedModel({ deltas: ['Vou '], until: new Promise(() => undefined) }));
    const look = chat.conversations.stopRequested.bind(chat.conversations);
    let failures = 1;
    chat.conversations.stopRequested = (...args) => (failures-- > 0 ? Promise.reject(new Error('throttled')) : look(...args));
    const answer = chat.send('conta uma história');
    const { conversationId, messageId } = await chat.beingAnswered();
    await chat.post('StopResponse', { conversationId, messageId }, 'guilherme');
    expect((await answer).events.at(-1)).toMatchObject({ type: 'message.completed', state: 'interrupted' });
  });

  it('a conversation deleted while it is answered does not come back', async () => {
    const chat = await makeChat(new ScriptedModel({ deltas: ['Vou '], until: new Promise(() => undefined) }));
    const answer = chat.send('oi');
    await chat.beingAnswered();
    await chat.post('DeleteAllConversations', {}, 'guilherme');
    await answer;
    expect(await chat.list()).toEqual([]);
  });
});

describe('RF-IA-CONVERSA-012 Limite de uso atingido e assistente indisponível', () => {
  /** Costs US$ 3, the monthly limit of a family. */
  const expensive = { deltas: ['Pronto.'], usage: { input: 3_000_000, output: 0 } };

  it('[RF-IA-CONVERSA-012] C01 Limite do mês atingido', async () => {
    const chat = await makeChat(new ScriptedModel(expensive));
    const conversationId = conversationOf((await chat.send('oi')).events);
    const start = (await chat.app.inject({ url: '/agent/v1/queries/GetAssistantStart', headers: as('guilherme') })).json();
    expect(start).toMatchObject({ availability: 'limit_reached', limitResetsOn: '2027-01-01' });
    expect(contractErrors('GetAssistantStart', start)).toEqual([]);
    expect((await chat.read(conversationId)).messages).toHaveLength(2);
  });

  it('[RF-IA-CONVERSA-012] C02 Limite atingido no meio de uma conversa', async () => {
    const chat = await makeChat(new ScriptedModel(expensive));
    const first = await chat.send('oi');
    expect(first.events.at(-1)).toMatchObject({ type: 'message.completed', state: 'complete' });
    const conversationId = conversationOf(first.events);
    const second = await chat.send({ conversationId, text: 'e agora?' });
    expect(second.events).toEqual([
      { type: 'message.failed', messageId: expect.any(String), notice: { type: 'notice', kind: 'limit', messageKey: 'assistant.limit.title', params: { date: '2027-01-01' } } },
    ]);
    expect(second.events.flatMap(streamErrors)).toEqual([]);
    expect(chat.model.requests).toHaveLength(1);
    expect((await chat.read(conversationId)).messages).toHaveLength(2);
  });

  it('refuses the eleventh request of a minute without asking the model', async () => {
    const chat = await makeChat(new ScriptedModel(...Array.from({ length: 10 }, () => say('Oi.'))));
    for (let i = 0; i < 10; i += 1) await chat.send('oi');
    expect((await chat.send('oi')).events).toMatchObject([{ type: 'message.failed', notice: { kind: 'limit', messageKey: 'assistant.error.rate' } }]);
    expect(chat.model.requests).toHaveLength(10);
    // One of them sent again takes nothing from the limit, and still gets its answer.
    expect(textOf((await chat.send({ clientMessageId: 'client-1', text: 'oi' })).events)).toBe('Oi.');
    expect(chat.model.requests).toHaveLength(10);
  });

  it('a model that does not answer is tried once more, and then the assistant is unavailable', async () => {
    const recovered = await makeChat(new ScriptedModel(fail(), say('Oi.')));
    expect(textOf((await recovered.send('oi')).events)).toBe('Oi.');
    const down = await makeChat(new ScriptedModel(fail(), fail()));
    expect((await down.send('oi')).events.at(-1)).toMatchObject({ type: 'message.failed', notice: { kind: 'unavailable', messageKey: 'assistant.unavailable.title', retry: true } });
    const refused = await makeChat(new ScriptedModel(fail(false)));
    expect((await refused.send('oi')).events.at(-1)).toMatchObject({ notice: { kind: 'unavailable' } });
  });
});

describe('RF-IA-CONVERSA-013 Sem conexão', () => {
  it('[RF-IA-CONVERSA-013] C03 Conexão cai durante a resposta', async () => {
    // Longer than what is held for a tool that may come (DIV-2838).
    const FIRST = 'Primeira parte. '.repeat(30);
    const connection = Promise.withResolvers<void>();
    const chat = await makeChat(new ScriptedModel({ deltas: [FIRST], until: connection.promise, calls: [['list_family_members', {}]] }, say('Segunda parte.')));
    await chat.app.listen({ host: '127.0.0.1', port: 0 });
    try {
      const { port } = chat.app.server.address() as AddressInfo;
      const lost = new AbortController();
      const response = await fetch(`http://127.0.0.1:${port}/agent/v1/commands/SendMessage`, {
        method: 'POST',
        signal: lost.signal,
        headers: { ...as('guilherme'), 'idempotency-key': KEY, 'content-type': 'application/json' },
        body: JSON.stringify({ clientMessageId: 'client-lost', locale: 'pt-BR', text: 'oi' }),
      });
      const reader = (response.body as ReadableStream<Uint8Array>).getReader();
      let received = '';
      while (!received.includes('Primeira parte.')) received += Buffer.from((await reader.read()).value ?? []).toString();
      const conversationId = /"conversationId":"([^"]+)"/.exec(received)?.[1] as string;
      expect((await chat.read(conversationId)).messages[1]).toMatchObject({ state: 'streaming' });
      lost.abort();
      connection.resolve();

      await expect.poll(async () => (await chat.read(conversationId)).messages[1]).toMatchObject({
        state: 'complete',
        parts: [{ type: 'text', text: FIRST }, { type: 'text', text: 'Segunda parte.' }],
      });
      // The app sends the same message again: it gets the answer that exists, and the model is not asked again.
      const again = await chat.send({ clientMessageId: 'client-lost', text: 'oi' });
      expect(textOf(again.events)).toBe(`${FIRST}Segunda parte.`);
      expect(again.events.at(-1)).toMatchObject({ type: 'message.completed', state: 'complete' });
      expect(chat.model.requests).toHaveLength(2);
    } finally {
      await chat.app.close();
    }
  });

  it('an answer that never finished is shown as interrupted, and does not hold the conversation', async () => {
    const clock = { now: () => NOW };
    const chat = await makeChat(new ScriptedModel(say('Oi.')), { clock, members: { read: () => Promise.resolve(GUILHERME) } });
    const started = new Date(NOW.getTime() - 10 * 60_000).toISOString();
    await chat.conversations.startTurn('guilherme', {
      conversationId: 'conv-lost',
      title: 'oi',
      clientMessageId: 'client-0',
      messages: [
        { messageId: 'm1', role: 'user', createdAt: started, state: 'complete', parts: [{ type: 'text', text: 'oi' }] },
        { messageId: 'm2', role: 'assistant', createdAt: started, state: 'streaming', parts: [] },
      ],
      now: started,
      retainedAfter: '2026-01-01T00:00:00.000Z',
      busyUntil: new Date(NOW.getTime() - 60_000).toISOString(),
    });
    expect((await chat.read('conv-lost')).messages[1].state).toBe('interrupted');
    expect((await chat.send({ conversationId: 'conv-lost', text: 'oi' })).events.at(-1)).toMatchObject({ state: 'complete' });
  });
});
