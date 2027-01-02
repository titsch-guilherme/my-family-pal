import { NOTHING_NEW, UNBACKED } from '../../src/application/prompt.ts';
import { describe, expect, it } from 'vitest';
import type { MemberContext } from '../../src/ports/member-context.ts';
import { cardOf, conversationOf, makeChat, type Service } from '../chat.ts';
import { contractErrors, streamErrors } from '../contract.ts';
import { GUILHERME } from '../helpers.ts';
import { ScriptedModel, call, fail, say } from '../scripted-model.ts';

const MEMBERS = [
  { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult', role: 'admin', status: 'active' },
  { memberId: 'marina', displayName: 'Marina', kind: 'adult', role: 'member', status: 'active' },
  { memberId: 'lia', displayName: 'Lia', kind: 'dependent', role: null, status: 'active' },
];
const MARINA: MemberContext = { ...GUILHERME, memberId: 'marina', displayName: 'Marina', role: 'member' };
const LIA: MemberContext = { ...GUILHERME, memberId: 'lia', displayName: 'Lia', role: 'dependent' };

type Refusals = Readonly<Partial<Record<string, () => Response>>>;

/** Records everything and refuses what `refuse` says. */
const serviceWith = (refuse: Refusals = {}): Service => ({ query }) => {
  const refused = refuse[query];
  if (refused) return refused();
  if (query === 'ListFamilyMembers') return Response.json({ items: MEMBERS });
  if (query === 'RecordProgress') return Response.json({ commandId: 'c', status: 'completed', result: { entryId: 'entry-1' } });
  return Response.json({ commandId: 'c', status: 'completed' });
};

const setup = async (model: ScriptedModel, { refuse, member = GUILHERME }: { refuse?: Refusals; member?: MemberContext } = {}) => {
  const person = { current: member };
  const chat = await makeChat(model, { service: serviceWith(refuse), members: { read: () => Promise.resolve(person.current) } });
  const commands = (name: string) => chat.calls.filter(({ query }) => query === name);
  return { ...chat, person, commands };
};

const weigh = (value: number, over: object = {}) => call('record_progress', { measureId: 'body-weight', value, ...over });
const denied = () => Response.json({ code: 'forbidden' }, { status: 403 });

describe('RF-IA-CONVERSA-005 Resultado da ação com cartão e atalho', () => {
  it('[RF-IA-CONVERSA-011] C02 Consultando e salvando: only a change that is made right away says "Salvando…"', async () => {
    const statusOf = async (step: ReturnType<typeof call>) => {
      const chat = await setup(new ScriptedModel(step, say('Pronto.')));
      return (await chat.send('oi')).events.flatMap((event) => (event.type === 'tool.started' ? [event.statusKey] : []));
    };
    expect(await statusOf(weigh(71.4))).toEqual(['assistant.status.saving']);
    expect(await statusOf(call('list_family_members'))).toEqual(['assistant.status.reading']);
    expect(await statusOf(call('delete_progress_entry', { entryId: 'entry-1' }))).toEqual(['assistant.status.reading']);
  });

  it('[RF-IA-CONVERSA-005] C02 Desfazer um registro simples', async () => {
    const chat = await setup(new ScriptedModel(weigh(71.4), say('Registrei.')));
    const { events } = await chat.send('pesei 71,4 hoje');
    expect(events.flatMap(streamErrors)).toEqual([]);
    const card = cardOf(events);
    expect(card).toMatchObject({ type: 'result_card', undo: { state: 'available' } });
    expect(await chat.undo(card.actionId)).toBe('ok');
    expect(chat.commands('DeleteProgressEntry')).toMatchObject([{ body: { familyId: 'fam-1', entryId: 'entry-1' }, headers: { 'idempotency-key': `agent-undo-${card.actionId}`, authorization: 'Bearer token-of-guilherme' } }]);
    const read = await chat.read(conversationOf(events));
    expect(contractErrors('GetConversation', read)).toEqual([]);
    expect(read.messages[1].parts.at(-1)).toMatchObject({ undo: { state: 'done' } });
  });

  it('asking again after an attempt that saved something is another request, and its card stays', async () => {
    const chat = await setup(new ScriptedModel(weigh(71.4), { stop: 'invalid' }, say('Já estava registrado.'), say(NOTHING_NEW)));
    const first = await chat.send('pesei 71,4 hoje');
    expect(first.events.at(-1)).toMatchObject({ type: 'message.failed' });
    await chat.send({ conversationId: conversationOf(first.events), text: 'pesei 71,4 hoje' });
    expect((await chat.read(conversationOf(first.events))).messages).toMatchObject([{ role: 'user' }, { state: 'failed', parts: [{ type: 'result_card' }, { type: 'notice' }] }, { role: 'user' }, { state: 'complete' }]);
  });

  describe('an answer that says that something was done without the tool (DIV-2813)', () => {
    const statesOf = async ({ read }: { read: (id: string) => Promise<{ messages: ReadonlyArray<{ state: string; parts: unknown }> }> }, events: Parameters<typeof conversationOf>[0]) => (await read(conversationOf(events))).messages.at(-1);

    it('is asked for the tool before it ends: the person sees the card, and the answer only once', async () => {
      const model = new ScriptedModel(say('Registrei seu peso de 71,4 kg.'), { ...weigh(71.4), deltas: ['Vou registrar agora.'] });
      const chat = await setup(model);
      const { events } = await chat.send('pesei 71,4 hoje');
      expect(events.flatMap(streamErrors)).toEqual([]);
      expect(events.at(-1)).toMatchObject({ type: 'message.completed' });
      expect(chat.commands('RecordProgress')).toHaveLength(1);
      expect(await statesOf(chat, events)).toMatchObject({ state: 'complete', parts: [{ type: 'text', text: 'Registrei seu peso de 71,4 kg.' }, { type: 'result_card' }] });
      expect(model.requests.at(-1)?.messages.at(-1)).toEqual({ role: 'user', text: UNBACKED });
    });

    it.each(['Registrei, sim.', 'Não registrei ainda.'])('and when it still does not use it, the last thing the person reads is that nothing was changed: "%s"', async (second) => {
      const model = new ScriptedModel(say('Registrei seu peso de 71,4 kg.'), say(second));
      const chat = await setup(model);
      const { events } = await chat.send('pesei 71,4 hoje');
      expect(events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.error.failed' } });
      expect(chat.commands('RecordProgress')).toHaveLength(0);
      // Neither one is read: both could be taken for what was done (DIV-2876).
      expect(events.some(({ type }) => type === 'text.delta')).toBe(false);
      // The next request does not take it as done.
      model.add(say('Oi!'));
      await chat.send({ conversationId: conversationOf(events), text: 'oi' });
      expect(JSON.stringify(model.requests.at(-1)?.messages)).toContain('nothing was changed');
    });

    it('refused when it is asked again: the person reads why', async () => {
      const chat = await setup(new ScriptedModel(say('Registrei.'), weigh(71.4), say('Você não tem permissão para isso.')), { refuse: { RecordProgress: denied } });
      const { events } = await chat.send('pesei 71,4 hoje');
      expect(await statesOf(chat, events)).toMatchObject({ state: 'complete', parts: [{ text: 'Você não tem permissão para isso.' }] });
    });

    it('only part of it is made when it is asked again: the person reads what was not', async () => {
      const both = { calls: [...(weigh(71.4).calls ?? []), ['log_water', {}] as const] };
      const model = new ScriptedModel(say('Registrei o peso e a água.'), both, say('A água não foi registrada.'));
      const chat = await setup(model);
      const { events } = await chat.send('pesei 71,4 e bebi água');
      expect(chat.commands('RecordProgress')).toHaveLength(1);
      expect(await statesOf(chat, events)).toMatchObject({ state: 'complete', parts: [{ text: 'A água não foi registrada.' }, { type: 'result_card' }] });
    });

    it('the model fails when it is asked again: the person still reads that nothing was changed', async () => {
      const chat = await setup(new ScriptedModel(say('Registrei.'), fail(false)));
      const { events } = await chat.send('pesei 71,4 hoje');
      expect(events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.error.failed' } });
    });

    it('about something done before, it ends as it is', async () => {
      const chat = await setup(new ScriptedModel(weigh(71.4), say('Registrei.'), say('Sim, registrei o seu peso.'), say(NOTHING_NEW)));
      const first = await chat.send('pesei 71,4 hoje');
      const { events } = await chat.send({ conversationId: conversationOf(first.events), text: 'você registrou?' });
      expect(await statesOf(chat, events)).toMatchObject({ state: 'complete', parts: [{ type: 'text', text: 'Sim, registrei o seu peso.' }] });
      expect(chat.commands('RecordProgress')).toHaveLength(1);
    });

    it('what was looked up and told is not asked again', async () => {
      const model = new ScriptedModel(call('list_family_members'), say('A Lia foi adicionada em 2025.'));
      const chat = await setup(model);
      expect((await chat.send('quem é a Lia?')).events.at(-1)).toMatchObject({ type: 'message.completed' });
      expect(model.requests).toHaveLength(2);
    });
  });

  describe('what was made before is not made again on its own (DIV-2814)', () => {
    const weighed = async () => {
      const model = new ScriptedModel(weigh(71.4), say('Registrei seu peso de 71,4 kg.'));
      const chat = await setup(model);
      const { events } = await chat.send('registra meu peso de hoje: 71,4 quilos');
      const next = async (text: string, ...script: Parameters<ScriptedModel['add']>) => {
        model.add(...script);
        return (await chat.send({ conversationId: conversationOf(events), text })).events;
      };
      return { ...chat, model, next, actionId: cardOf(events).actionId, conversationId: conversationOf(events) };
    };

    it.each(['você registrou?', 'obrigado', 'tem certeza?', 'did you log it?'])('"%s": the tool used again changes nothing, and the model says that it is done', async (text) => {
      const chat = await weighed();
      const events = await chat.next(text, weigh(71.4, { memberId: 'guilherme' }), say('Sim, seu peso já está registrado.'));
      expect(chat.commands('RecordProgress')).toHaveLength(1);
      expect(events.at(-1)).toMatchObject({ type: 'message.completed', state: 'complete' });
      expect(events.some((event) => event.type === 'part.added')).toBe(false);
      expect(events).toContainEqual(expect.objectContaining({ type: 'tool.finished', state: 'done' }));
      expect(JSON.stringify(chat.model.requests.at(-1)?.messages.at(-1))).toContain('alreadyDone');
    });

    it('nor when the answer first says it without the tool, and is asked for it', async () => {
      const chat = await weighed();
      const events = await chat.next('você registrou?', say('Registrei.'), weigh(71.4), say('Seu peso já estava registrado.'));
      expect(chat.commands('RecordProgress')).toHaveLength(1);
      expect(events.at(-1)).toMatchObject({ type: 'message.completed', state: 'complete' });
    });

    it.each(['registra 71,4 de novo', 'pesei 71,4', 'mais uma vez, por favor, outra igual'])('"%s" asks for it: it is made', async (text) => {
      const chat = await weighed();
      await chat.next(text, weigh(71.4), say('Registrei.'));
      expect(chat.commands('RecordProgress')).toHaveLength(2);
    });

    it('"sim" makes it when the assistant asked', async () => {
      const chat = await weighed();
      await chat.next('você registrou?', say('Sim. **Quer registrar outra vez?** 🙂'));
      await chat.next('sim', weigh(71.4), say('Registrei.'));
      expect(chat.commands('RecordProgress')).toHaveLength(2);
    });

    it('another value is another change, and so is one that was undone', async () => {
      const chat = await weighed();
      await chat.next('você registrou?', weigh(72), say('Registrei.'));
      expect(chat.commands('RecordProgress')).toHaveLength(2);
      const undone = await weighed();
      await undone.undo(undone.actionId);
      await undone.next('e agora?', weigh(71.4), say('Registrei.'));
      expect(undone.commands('RecordProgress')).toHaveLength(2);
    });

    it('the model reads the tool it used then, with what it got and its result, and the app never does', async () => {
      const chat = await weighed();
      await chat.next('obrigado', say('De nada!'));
      expect(chat.model.requests.at(-1)?.messages).toMatchObject([
        { role: 'user' },
        { role: 'assistant', blocks: [{ type: 'tool_call', id: 'before-1-0', name: 'record_progress', input: { measureId: 'body-weight', value: 71.4 } }] },
        { role: 'tools', answers: [{ callId: 'before-1-0', failed: false, content: '{"done":true}' }] },
        { role: 'assistant', blocks: [{ type: 'text' }] },
        { role: 'user', text: 'obrigado' },
      ]);
      const read = await chat.read(chat.conversationId);
      expect(contractErrors('GetConversation', read)).toEqual([]);
      expect(JSON.stringify(read)).not.toContain('"made"');
    });
  });

  it.each([
    ['the person may not do it any more', denied, 'forbidden'],
    ['the service refuses', () => Response.json({ code: 'starting-value' }, { status: 409 }), 'undo-refused'],
    ['the service is out of the air', () => new Response(null, { status: 503 }), 'service-unavailable'],
  ])('when %s, the entry stays and the person can see it', async (_when, answer, code) => {
    const chat = await setup(new ScriptedModel(weigh(71.4), say('Registrei.')), { refuse: { DeleteProgressEntry: answer } });
    const { events } = await chat.send('pesei 71,4 hoje');
    expect(await chat.undo(cardOf(events).actionId)).toBe(code);
    expect((await chat.read(conversationOf(events))).messages[1].parts.at(-1)).toMatchObject({ undo: { state: 'available' } });
  });

  it('whoever left the family undoes nothing', async () => {
    const chat = await setup(new ScriptedModel(weigh(71.4), say('Registrei.')));
    const { actionId } = cardOf((await chat.send('pesei 71,4 hoje')).events);
    chat.person.current = { ...GUILHERME, familyId: 'fam-2' };
    expect(await chat.undo(actionId)).not.toBe('ok');
    expect(chat.commands('DeleteProgressEntry')).toEqual([]);
  });
});

describe('RF-IA-LIMITES-002 Paridade com a interface', () => {
  it('[RF-IA-LIMITES-002] C02 Mesmas validações', async () => {
    const refused = () => Response.json({ code: 'validation-failed', errors: [{ field: 'date', code: 'future' }] }, { status: 422 });
    const chat = await setup(new ScriptedModel(weigh(71, { date: '2026-12-20' }), say('A data não pode ser no futuro.')), { refuse: { RecordProgress: refused } });
    const { events } = await chat.send('peso 71 no dia 20');
    expect(events.filter(({ type }) => type === 'part.added')).toEqual([]);
    expect(chat.model.requests.at(-1)?.messages.at(-1)).toMatchObject({ role: 'tools', answers: [{ failed: true, content: expect.stringContaining('\\"validation-failed\\"') }] });
  });
});

describe('RF-IA-LIMITES-006 Ações em nome de dependente só pelo responsável', () => {
  it('[RF-IA-LIMITES-006] C01 Responsável', async () => {
    const chat = await setup(new ScriptedModel(weigh(28, { memberId: 'lia' }), say('Registrei.')));
    const { events } = await chat.send('registra 28 kg para a lia hoje');
    expect(chat.commands('RecordProgress')).toMatchObject([{ body: { memberId: 'lia', measureId: 'body-weight', value: 28 } }]);
    expect(cardOf(events)).toMatchObject({ target: { memberId: 'lia', displayName: 'Lia' } });
  });

  it('[RF-IA-LIMITES-006] C02 Quem não é responsável', async () => {
    const chat = await setup(new ScriptedModel(weigh(28, { memberId: 'lia' }), say('Só quem é responsável pela Lia.')), { member: MARINA, refuse: { RecordProgress: denied } });
    const { events } = await chat.send('registra 28 kg para a lia hoje');
    expect(events.filter(({ type }) => type === 'part.added')).toEqual([]);
    expect(chat.model.requests.at(-1)?.messages.at(-1)).toMatchObject({ role: 'tools', answers: [{ failed: true, content: expect.stringContaining('denied') }] });
  });
});

describe('RF-IA-LIMITES-007 Dados de outro adulto (sem restrição entre adultos)', () => {
  it('[RF-IA-LIMITES-007] C01 Pedido sobre dados de outro adulto', async () => {
    const chat = await setup(new ScriptedModel(call('get_progress_history', { memberId: 'marina', measureId: 'body-weight' }), say('62 kg.')));
    await chat.send('quanto a marina pesou na última semana?');
    // With the permissions of who asked: the service decides.
    expect(chat.calls.at(-1)).toMatchObject({ params: { memberId: 'marina' }, headers: { authorization: 'Bearer token-of-guilherme' } });
  });
});

describe('RF-IA-FERRAMENTAS-005 Membro-alvo nas ferramentas', () => {
  it('[RF-IA-FERRAMENTAS-005] C01 Membro-alvo permitido', async () => {
    const chat = await setup(new ScriptedModel(weigh(28, { memberId: 'lia' }), say('Registrei.')));
    await chat.send('a lia pesou 28');
    expect(chat.commands('RecordProgress')).toMatchObject([{ body: { memberId: 'lia' } }]);
  });

  it('[RF-IA-FERRAMENTAS-005] C02 Membro-alvo não permitido', async () => {
    const chat = await setup(new ScriptedModel(weigh(28, { memberId: 'casey' }), say('Não achei essa pessoa.')));
    await chat.send('o casey pesou 28');
    expect(chat.commands('RecordProgress')).toEqual([]);
  });

  it('[RF-IA-FERRAMENTAS-005] C03 Alvo padrão', async () => {
    const chat = await setup(new ScriptedModel(weigh(28), say('Registrei.')), { member: LIA });
    const card = cardOf((await chat.send('pesei 28')).events);
    expect(chat.commands('RecordProgress')).toMatchObject([{ body: { memberId: 'lia' } }]);
    expect(card).not.toHaveProperty('target');
  });
});
