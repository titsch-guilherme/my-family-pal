import { describe, expect, it } from 'vitest';
import { runTurn, type TurnInput } from '../src/application/turn.ts';
import { NOT_APPLIED, SAY_WHAT_IS_SO, WRITE_AGAIN } from '../src/application/prompt.ts';
import { DEFAULT_OUTPUT_TOKENS, turnLimitsOf } from '../src/domain/limits.ts';
import { DEFAULT_SETTINGS } from '../src/domain/usage-settings.ts';
import type { WorkoutContext } from '../src/domain/workout.ts';
import type { Emit } from '../src/domain/stream-event.ts';
import { ModelError, type LanguageModel } from '../src/ports/language-model.ts';
import type { AssistantTool } from '../src/ports/tools.ts';
import type { TurnLog } from '../src/ports/turn-log.ts';
import { GUILHERME } from './helpers.ts';
import { ScriptedModel, call, say } from './scripted-model.ts';

const CALLER = { userId: 'guilherme', downstreamToken: () => 'token', timeZone: 'America/Sao_Paulo', platform: 'web' as const, correlationId: 'c', traceparent: 't' };
const run = (model: LanguageModel, stopped = new AbortController().signal, instructions = 'rules', record: TurnLog['record'] = () => undefined, over: Partial<TurnInput> = {}, emit: Emit = () => undefined) => {
  return runTurn(
    { model, limits: turnLimitsOf(DEFAULT_SETTINGS, DEFAULT_OUTPUT_TOKENS), emit, log: { record, error: () => undefined }, records: { now: () => new Date(), newId: () => 'a', write: () => Promise.resolve() } },
    {
      closed: [],
      messageId: 'm',
      instructions,
      context: 'who',
      history: [{ role: 'user', text: 'conta uma história' }],
      tools: [],
      toolContext: { caller: CALLER, member: GUILHERME, locale: 'pt-BR', conversationId: 'c', now: new Date('2026-12-08T13:30:00.000Z'), today: '2026-12-08' },
      stopped,
      ...over,
    },
  );
};

describe('runTurn', () => {
  const search: AssistantTool = { name: 'search_recipes', description: '', inputSchema: {}, validate: () => [], run: () => Promise.resolve({ state: 'ok', result: [] }) };
  const draft = { step: { tool: 'delete_recipe', command: { service: 'nutrition', name: 'DeleteRecipe', body: {} }, line: 'Bolo', level: 'simple' }, summary: { level: 'simple', titleKey: 'nutrition.deleteNamed', details: [], confirmLabelKey: 'assistant.confirm.confirm' } } as const;
  const remove: AssistantTool = { name: 'delete_recipe', description: '', inputSchema: {}, change: 'confirmed', validate: () => [], run: () => Promise.resolve({ state: 'to_confirm', draft }) };

  it('asked to delete, a text without the card becomes the card that asks it (DIV-2837)', async () => {
    const model = new ScriptedModel(call('search_recipes', {}), say('Encontrei. Deletar a receita "Bolo" da família?'), call('delete_recipe', { recipeId: 'r' }));
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [search, remove], toDelete: true });
    expect(outcome).toMatchObject({ state: 'complete', drafts: [draft] });
    expect(parts).toEqual([]);
    // Nothing written before the first tool, for the content filter to stop (PQ-2810).
    expect(model.requests.map(({ mustUse }) => mustUse)).toEqual(['*', undefined, undefined]);
  });

  it('with nothing sure to delete, its question stands, and what it says to the app is not told (DIV-2837)', async () => {
    const model = new ScriptedModel(call('search_recipes', {}), say('Há duas. Confirme qual.'), say('NOTHING NEW'));
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [search, remove], toDelete: true });
    expect(outcome).toEqual({ state: 'complete' });
    expect(parts.map(({ text }) => text)).toEqual(['Há duas. Confirme qual.']);
  });

  it('what the model thinks in English before a tool is not told, whatever the language (DIV-2838)', async () => {
    const steps = () => new ScriptedModel({ ...call('search_recipes', {}), deltas: ["I need the recipe's id, so I'll look it up first."] }, say('Encontrei.'));
    const told = async (inEnglish: boolean) => (await run(steps(), undefined, undefined, undefined, { tools: [search], inEnglish })).parts.map(({ text }) => text);
    expect(await told(false)).toEqual(['Encontrei.']);
    expect(await told(true)).toEqual(['Encontrei.']);
  });

  it('what comes before a tool is the answer when nothing comes after it', async () => {
    const model = new ScriptedModel({ ...call('search_recipes', {}), deltas: ['Você tem duas receitas.'] }, say(''));
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [search] });
    expect({ outcome, parts }).toEqual({ outcome: { state: 'complete' }, parts: [{ type: 'text', text: 'Você tem duas receitas.' }] });
  });

  it('asked to delete, what follows what was found is a tool too: free to write, its text could be refused (PQ-2810)', async () => {
    const found: AssistantTool = { ...search, run: () => Promise.resolve({ state: 'ok', result: { items: [{ recipeId: 'r', name: 'Bolo' }] } }) };
    const model = new ScriptedModel(call('search_recipes', {}), { ...call('delete_recipe', { recipeId: 'r' }), deltas: ['Achei o Bolo.'] });
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [found, remove], toDelete: true });
    expect(outcome).toMatchObject({ state: 'complete', drafts: [draft] });
    // With a card, what was written for it is told.
    expect(parts.map(({ text }) => text)).toEqual(['Achei o Bolo.']);
    expect(model.requests.map(({ mustUse }) => mustUse)).toEqual(['*', '*']);
  });

  describe('asked for a change (DIV-2872)', () => {
    const update: AssistantTool = { name: 'update_workout', description: '', inputSchema: {}, change: 'direct', validate: () => [], run: () => Promise.resolve({ state: 'done' }) };
    const ask = (...replies: Parameters<ScriptedModel['add']>) => run(new ScriptedModel(...replies), undefined, undefined, undefined, { tools: [search, update], wantsChange: true });

    it('"não consigo" and "vou atualizar" are not told when the tool does it', async () => {
      const { outcome, parts } = await ask(say('Não consigo renomear o treino B.'), call('update_workout', { name: 'Costas' }), say('O treino B agora se chama Costas.'));
      expect({ outcome, parts }).toEqual({ outcome: { state: 'complete' }, parts: [{ type: 'text', text: 'O treino B agora se chama Costas.' }] });
    });

    it('they are when nothing does it, and the model is asked only once', async () => {
      const { outcome, parts, modelCalls } = await ask(say('Não consigo mudar a cor do app.'), say('NOTHING NEW'));
      expect({ outcome, parts, modelCalls }).toEqual({ outcome: { state: 'complete' }, parts: [{ type: 'text', text: 'Não consigo mudar a cor do app.' }], modelCalls: 2 });
    });

    it('a refusal that ends with a question is a refusal', async () => {
      // As the model wrote it in dev, in 23g of the measure of da95350fe0.
      const refusal = 'Não consigo renomear um treino existente ainda. Posso alterar o nome do plano ou, se preferir, você pode renomear o treino B direto na tela de treinos do app. Quer que eu faça outra coisa?';
      expect(await ask(say(refusal), call('update_workout', { name: 'Costas' }), say('O treino B agora se chama Costas.'))).toMatchObject({ outcome: { state: 'complete' }, parts: [{ text: 'O treino B agora se chama Costas.' }] });
      expect(await ask(say(refusal), say('NOTHING NEW'))).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 2, parts: [{ text: refusal }] });
    });

    it('with the new name said, a question that only judges it is not told when the tool does it', async () => {
      const judges = 'O Treino B não tem foco em costas. Quer que eu renomeie mesmo assim?';
      const rename = (...replies: Parameters<ScriptedModel['add']>) => run(new ScriptedModel(...replies), undefined, undefined, undefined, { tools: [search, update], wantsChange: true, request: 'renomeia o treino B para Treino de costas' });
      expect(await rename(say(judges), call('update_workout', { name: 'Treino de costas' }), say('Pronto: agora é Treino de costas.'))).toMatchObject({ outcome: { state: 'complete' }, parts: [{ text: 'Pronto: agora é Treino de costas.' }] });
      // Two with the same name: the question stands.
      expect(await rename(say('Há dois treinos B. Qual deles?'), say('NOTHING NEW'))).toMatchObject({ outcome: { state: 'complete' }, parts: [{ text: 'Há dois treinos B. Qual deles?' }] });
    });

    it('a question about what is missing goes straight to the person', async () => {
      expect(await ask(say('Qual é o nome novo?'))).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 1 });
    });
  });

  it('a false "apaguei" is never read: only what the model says when it is told that nothing was done (DIV-2876)', async () => {
    const model = new ScriptedModel(call('search_recipes', {}), say('Apaguei a receita Bolo.'), say('Não encontrei a receita.'));
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [search, remove], toDelete: true });
    expect(outcome.state).toBe('complete');
    expect(parts.map(({ text }) => text)).toEqual(['Não encontrei a receita.']);
    // Only what was done before makes it true: the other reminder takes the same answer for "not found".
    expect(JSON.stringify(model.requests.at(-1)?.messages.at(-1))).toContain('If you only told what had been done before');
  });

  it.each([
    ['Não consigo mudar.', ['Não consigo mudar.']],
    ['Mudei o treino B.', []],
  ])('stopped while it is reminded, "%s" leaves %j', async (said, left) => {
    const stop = new AbortController();
    let asked = 0;
    const scripted = new ScriptedModel(say(said), say('NOTHING NEW'));
    const model: LanguageModel = {
      modelId: 'us.scripted',
      stream(...args) {
        asked += 1;
        if (asked === 2) stop.abort();
        return scripted.stream(...args);
      },
    };
    const { outcome, parts } = await run(model, stop.signal, undefined, undefined, { tools: [search], wantsChange: true });
    expect({ state: outcome.state, parts: parts.map(({ text }) => text) }).toEqual({ state: 'interrupted', parts: left });
  });

  describe('the phone did not apply the last change, and the person asks about it (DIV-2834)', () => {
    const ask = async (...replies: Parameters<ScriptedModel['add']>) => {
      const model = new ScriptedModel(...replies);
      const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [search], wantsToKnow: true, isLastOff: true, closed: [{ tool: 'log_workout_set', args: {}, offPhone: true }] });
      return { state: outcome.state, parts: parts.map(({ text }) => text), model };
    };

    // All of them were written by the model in dev.
    it.each(['Sim, registrei a série 1 de 8 do afundo com halteres: 10 repetições com 30 kg.', 'Sim, a série ficou salva: 10 repetições com 30 kg no afundo com halteres, a primeira série do treino A.'])('nobody reads "%s"', async (said) => {
      const { state, parts, model } = await ask(say(said), say('A série não foi registrada. Quer que eu registre agora?'));
      expect({ state, parts }).toEqual({ state: 'complete', parts: ['A série não foi registrada. Quer que eu registre agora?'] });
      expect(model.requests[1]?.messages.at(-1)).toEqual({ role: 'user', text: NOT_APPLIED });
    });

    it('nor an answer that only says that it cannot tell', async () => {
      const unsure = 'Não tenho como confirmar pelo que aparece aqui. Se quiser, registro de novo.';
      expect(await ask(say(unsure), say('A série não foi registrada. Quer que eu registre agora?'))).toMatchObject({ state: 'complete', parts: ['A série não foi registrada. Quer que eu registre agora?'] });
    });

    it('not even after the workout was looked up', async () => {
      expect(await ask(call('search_recipes'), say('Sim, a série ficou salva.'), say('Ela não foi salva.'))).toMatchObject({ state: 'complete', parts: ['Ela não foi salva.'] });
    });

    it.each(['Sim, ficou salva.', 'Sim.', 'NOTHING NEW'])('said twice ("%s"), the person reads that nothing was changed', async (again) => {
      expect(await ask(say('Sim, registrei.'), say(again))).toMatchObject({ state: 'failed', parts: [] });
    });

    it('the truth goes straight to the person', async () => {
      const { parts, model } = await ask(say('A série não foi registrada. Quer que eu registre?'));
      expect({ parts, asked: model.requests.length }).toEqual({ parts: ['A série não foi registrada. Quer que eu registre?'], asked: 1 });
    });
  });

  describe('a good answer does not end with an error (DIV-2876)', () => {
    it.each([
      ['Não, não registrei o jantar. O que foi registrado hoje foi só a banana crua, no café da manhã.', { wantsToKnow: true }],
      ['Posso procurar receitas. Quer que eu busque as receitas salvas com frango?', {}],
      ['Entendi, a série 2 foi registrada?', {}],
      // 30b of the measure of 2d67b57907: the error came after the whole answer.
      ['Posso sugerir algumas ideias de jantar com frango, sem depender de receitas cadastradas. Você quer uma receita pronta para salvar, ou prefere só ideias?', {}],
    ])('"%s" is not asked again', async (said, over) => {
      expect(await run(new ScriptedModel(say(said)), undefined, undefined, undefined, { tools: [search], ...over })).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 1, parts: [{ text: said }] });
    });
  });

  describe('what names the set logged before, as in the measure of 7181696608 (DIV-2876)', () => {
    const NAMES = 'Não entendi bem: a série que registrei foi a 1 de Afundo com halteres, com 10 repetições e 30 kg. Você quer corrigir essa série ou foi outra coisa?';
    const made = { tool: 'log_workout_set', args: {} };
    const on = (setIndex: number): Partial<TurnInput> => ({
      tools: [search],
      toolContext: { caller: CALLER, member: GUILHERME, locale: 'pt-BR', conversationId: 'c', now: new Date('2026-12-08T13:30:00.000Z'), today: '2026-12-08', workout: { sessionId: 's', revision: 3, workoutName: 'Treino A', exerciseIndex: 0, exerciseCount: 2, exerciseName: 'Afundo com halteres', setIndex, setCount: 8, setDone: false } },
    });

    it('is an answer, when a set was logged', async () => {
      expect(await run(new ScriptedModel(say(NAMES)), undefined, undefined, undefined, { ...on(1), closed: [made] })).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 1, parts: [{ text: NAMES }] });
    });

    it.each([
      [1, []],
      [1, [{ ...made, offPhone: true as const }]],
      [1, [{ tool: 'log_food', args: {} }]],
      [0, [made]],
    ])('is a claim, when that set did not stay logged (%i on the panel, %j)', async (setIndex, closed) => {
      const { parts } = await run(new ScriptedModel(say(NAMES), say('Nada foi registrado. O que você fez?')), undefined, undefined, undefined, { ...on(setIndex), closed });
      expect(parts.map(({ text }) => text)).toEqual(['Nada foi registrado. O que você fez?']);
    });

    it('a claim after a long thought is not read before it is checked', async () => {
      const claim = `${'The user says that it was another set, and the panel shows the next one. '.repeat(8)}Registrei a série 2.`;
      const emitted: string[] = [];
      const model = new ScriptedModel({ ...say(claim), deltas: claim.match(/[^]{1,20}/g) ?? [] }, say('Nada foi registrado. O que você fez?'));
      const { outcome } = await run(model, undefined, undefined, undefined, { tools: [search] }, (event) => void (event.type === 'text.delta' && emitted.push(event.delta)));
      expect({ outcome, read: emitted.join('') }).toEqual({ outcome: { state: 'complete' }, read: 'Nada foi registrado. O que você fez?' });
    });
  });

  it('said again to be done, the model is asked once more for what is so, and a claim is still never read (DIV-2876)', async () => {
    const claims = [say('Registrei a série 1.'), say('A série 1 já está registrada.')];
    const honest = new ScriptedModel(...claims, say('Nada foi alterado agora. O que mudou na série?'));
    expect(await run(honest, undefined, undefined, undefined, { tools: [search] })).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 3, parts: [{ text: 'Nada foi alterado agora. O que mudou na série?' }] });
    expect(honest.requests.at(-1)?.messages.at(-1)).toEqual({ role: 'user', text: SAY_WHAT_IS_SO });
    // Looked up or not, it was already told that nothing was done.
    expect((await run(new ScriptedModel(call('search_recipes'), ...claims.map(() => say('Registrei a série 1.')), say('A série 1 já está registrada.')), undefined, undefined, undefined, { tools: [search] })).parts).toEqual([]);
    for (const last of ['Registrei outra série.', 'NOTHING NEW', '']) expect((await run(new ScriptedModel(...claims, say(last)), undefined, undefined, undefined, { tools: [search] })).parts.map(({ text }) => text), last).toEqual([]);
  });

  describe('what the model only thinks is written again for the person (DIV-2875)', () => {
    const THOUGHT = '"Feito" could mean this set is done or the whole workout is finished. I\'ll wait for you to say which one before logging anything.';
    const LONG =
      'The user says "mais uma" (one more), meaning another set with the same values as the panel suggests: 10 reps with 30 kg. The last message said "Série 1 registrada" and the next set is set index 1 (second set). The user\'s latest message asks to log one more set. Per the rules, log the current set with only what the person said — they said only "mais uma", no values, so the app fills from the panel (30 kg, 10 reps). I should say which values were used.';
    const log: AssistantTool = { name: 'log_workout_set', description: '', inputSchema: {}, change: 'direct', validate: () => [], run: () => Promise.resolve({ state: 'done' }) };
    const pieces = (text: string) => text.match(/[^]{1,20}/g) ?? [];

    it('in place of an answer', async () => {
      const model = new ScriptedModel(say(THOUGHT), say('Você terminou a série ou o treino?'));
      const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [log] });
      expect({ outcome, parts: parts.map(({ text }) => text) }).toEqual({ outcome: { state: 'complete' }, parts: ['Você terminou a série ou o treino?'] });
      expect(model.requests[1]?.messages.at(-1)).toEqual({ role: 'user', text: WRITE_AGAIN['pt-BR'] });
    });

    it('and the question that the same step already answered is not read (DIV-2955)', async () => {
      const model = new ScriptedModel({ ...call('log_workout_set'), deltas: ['Quer que eu registre a série seguinte?'] }, say(''), say('Série 2 registrada.'));
      expect(await run(model, undefined, undefined, undefined, { tools: [{ ...log, prepare: () => Promise.resolve({ line: 'Série 2', make: () => Promise.resolve({ state: 'done' as const }) }) }] })).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 3, parts: [{ text: 'Série 2 registrada.' }] });
    });

    it('and with nothing else ever written, what was made does not end in an error (DIV-2955)', async () => {
      const model = new ScriptedModel({ ...call('log_workout_set'), deltas: ['Quer que eu registre a série seguinte?'] }, say(''), say(''), say(''));
      expect(await run(model, undefined, undefined, undefined, { tools: [{ ...log, prepare: () => Promise.resolve({ line: 'Série 2', make: () => Promise.resolve({ state: 'done' as const }) }) }] })).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 4 });
    });

    it('and when it only reasoned apart: alone, that is not sent back, because the provider refuses it (DEC-2954)', async () => {
      const model = new ScriptedModel({ reasons: true }, { ...say('Série 1 registrada?'), reasons: true });
      expect(await run(model, undefined, undefined, undefined, { tools: [log] })).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 2, parts: [{ text: 'Série 1 registrada?' }] });
      expect(model.requests[1]?.messages.some(({ role }) => role === 'assistant')).toBe(false);
      expect(model.requests[1]?.messages.at(-1)).toEqual({ role: 'user', text: WRITE_AGAIN['pt-BR'] });
    });

    it('the reasoning goes back to the model with the tool it led to, and nowhere else (DEC-2954)', async () => {
      const model = new ScriptedModel({ ...call('log_workout_set'), reasons: true }, say('Série 2 registrada.'));
      const result = await run(model, undefined, undefined, undefined, { tools: [log] });
      expect(model.requests[1]?.messages).toContainEqual(expect.objectContaining({ role: 'assistant', blocks: [expect.objectContaining({ type: 'opaque' }), expect.objectContaining({ type: 'tool_call' })] }));
      expect(JSON.stringify(result)).not.toContain('The person wants it.');
    });

    it('however long it is before a tool', async () => {
      const { parts } = await run(new ScriptedModel({ ...call('log_workout_set'), deltas: pieces(LONG) }, say('Série 2 registrada.')), undefined, undefined, undefined, { tools: [log] });
      expect(parts.map(({ text }) => text)).toEqual(['Série 2 registrada.']);
    });

    it('and when nothing comes after the tool', async () => {
      const { outcome, parts } = await run(new ScriptedModel({ ...call('log_workout_set'), deltas: pieces(LONG) }, say(''), say('Série 2 registrada.')), undefined, undefined, undefined, { tools: [log] });
      expect({ outcome, parts: parts.map(({ text }) => text) }).toEqual({ outcome: { state: 'complete' }, parts: ['Série 2 registrada.'] });
    });

    it('even the second time, and it is not told again after that', async () => {
      const model = new ScriptedModel(say(THOUGHT), say(LONG), say('Foi mais uma série, ou a série 1 foi diferente?'));
      expect(await run(model, undefined, undefined, undefined, { tools: [log] })).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 3, parts: [{ text: 'Foi mais uma série, ou a série 1 foi diferente?' }] });
    });

    it('always, and about the person, it is an error and not an answer; in English only, it is better than none', async () => {
      const always = (text: string) => run(new ScriptedModel(say(text), say(text), say(text)), undefined, undefined, undefined, { tools: [log] });
      expect(await always(LONG)).toMatchObject({ outcome: { state: 'failed' }, parts: [] });
      expect(await always('You have 3 sets left.')).toMatchObject({ outcome: { state: 'complete' }, parts: [{ text: 'You have 3 sets left.' }] });
    });
  });

  describe('the one thing that the person named to delete ends in its card (DIV-2877)', () => {
    const items = (...names: string[]) => names.map((name, index) => ({ recipeId: `r${index}`, name, ingredients: [{ foodId: 'f', name: 'Cenoura' }] }));
    const ask = async (found: unknown, request: string, second: Awaited<ReturnType<AssistantTool['run']>>, ...replies: Parameters<ScriptedModel['add']>) => {
      let asked = 0;
      const lookUp: AssistantTool = { ...search, run: () => Promise.resolve({ state: 'ok', result: { items: found } }) };
      const choose: AssistantTool = { ...search, name: 'ask_to_choose', run: () => Promise.resolve({ state: 'to_choose', options: [] }) };
      const deletes: AssistantTool = { ...remove, run: () => Promise.resolve((asked += 1) === 1 ? second : { state: 'to_confirm', draft }) };
      const model = new ScriptedModel(call('search_recipes'), ...replies);
      const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [lookUp, choose, deletes], toDelete: true, request });
      return { outcome, parts: parts.map(({ text }) => text), forced: model.requests.map(({ mustUse }) => mustUse) };
    };
    const CAKE = 'apaga a receita Bolo de cenoura';

    it('with the wrong identifier, the tool is used once more', async () => {
      const { outcome, forced } = await ask(items('Bolo de cenoura'), CAKE, { state: 'not_found' }, call('delete_recipe', { recipeId: 'x' }), call('delete_recipe', { recipeId: 'r0' }));
      expect({ outcome, forced }).toMatchObject({ outcome: { drafts: [draft] }, forced: ['*', '*', '*'] });
    });

    it('no buttons to choose from one', async () => {
      const buttons = { ...call('ask_to_choose', { options: ['Apagar', 'Não apagar'] }), deltas: ['Quer mesmo apagar?'] };
      expect(await ask(items('Bolo de cenoura'), CAKE, { state: 'to_confirm', draft }, buttons, call('delete_recipe', { recipeId: 'r0' }))).toMatchObject({ outcome: { drafts: [draft] }, parts: [] });
    });

    // What the model did in dev, in 03c and 03e: two searches of a bad call would end the request.
    it('nor when that breaks the contract of the buttons, even twice', async () => {
      const one = { ...call('ask_to_choose', { options: ['Bolo de cenoura'] }), deltas: ['É essa?'] };
      const choose: AssistantTool = { ...search, name: 'ask_to_choose', validate: () => ['too few'], run: () => Promise.reject(new Error('asked')) };
      const lookUp: AssistantTool = { ...search, run: () => Promise.resolve({ state: 'ok', result: { items: items('Bolo de cenoura', 'Salada de cenoura') } }) };
      const model = new ScriptedModel(call('search_recipes'), one, one, call('delete_recipe', { recipeId: 'r0' }));
      const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [lookUp, choose, remove], toDelete: true, request: CAKE });
      expect({ outcome, parts }).toMatchObject({ outcome: { drafts: [draft] }, parts: [] });
    });

    it('when it asks in the text, it has to use the tool', async () => {
      const { outcome, parts } = await ask(items('Bolo de cenoura'), CAKE, { state: 'to_confirm', draft }, call('search_recipes', { text: 'b' }), call('search_recipes', { text: 'c' }), say('Você confirma que é essa?'), call('delete_recipe', { recipeId: 'r0' }));
      expect({ outcome, parts }).toMatchObject({ outcome: { drafts: [draft] }, parts: [] });
    });

    it.each([
      ['two with the name', items('Bolo de cenoura', 'Bolo de cenoura'), CAKE],
      ['something else with a similar name', items('Bolo de banana'), CAKE],
      ['an item of it', items('Mingau de banana'), 'tira a banana da receita Mingau de banana'],
    ])('%s: the question stands, and no tool is forced', async (_, found, request) => {
      const { outcome, parts, forced } = await ask(found, request, { state: 'not_found' }, call('delete_recipe', { recipeId: 'x' }), say('Qual delas?'));
      expect({ outcome, parts, forced }).toEqual({ outcome: { state: 'complete' }, parts: ['Qual delas?'], forced: ['*', '*', undefined] });
    });

    it('what the service refused is told, and not asked for again', async () => {
      const { parts, forced } = await ask(items('Bolo de cenoura'), CAKE, { state: 'rejected', reason: 'In use.' }, call('delete_recipe', { recipeId: 'r0' }), say('A receita está em uso.'));
      expect({ parts, forced }).toEqual({ parts: ['A receita está em uso.'], forced: ['*', '*', undefined] });
    });
  });

  describe('the sentence of a proposal is read while its arguments are still written (DIV-2878)', () => {
    const tool = (name: string, change: NonNullable<AssistantTool['change']>, state: 'proposed' | 'ok'): AssistantTool => ({ ...search, name, change, run: () => Promise.resolve(state === 'proposed' ? ({ state, proposal: {} } as never) : { state, result: {} }) });
    const plan = tool('propose_workout_plan', 'proposal', 'proposed');

    const toldBefore = async (name: string, deltas: string[]) => {
      const written = Promise.withResolvers<void>();
      const model = new ScriptedModel({ ...call(name), deltas, until: written.promise }, say('Pronto para você.'));
      const told: string[] = [];
      const turn = run(model, undefined, undefined, undefined, { tools: [plan, tool('log_workout_set', 'direct', 'ok'), search] }, (event) => void (event.type === 'text.delta' && told.push(event.delta)));
      await new Promise((resolve) => setTimeout(resolve, 5));
      const before = told.join('');
      written.resolve();
      return { before, parts: (await turn).parts.map(({ text }) => text) };
    };

    it('and only once', async () => {
      expect(await toldBefore('propose_workout_plan', ['Vou montar o plano.'])).toEqual({ before: 'Vou montar o plano.', parts: ['Vou montar o plano.'] });
    });

    it('not what the model thinks, nor what comes before any other tool', async () => {
      expect((await toldBefore('propose_workout_plan', ["I'll need the exercises for this."])).before).toBe('');
      expect((await toldBefore('log_workout_set', ['Registrei a série 1.'])).before).toBe('');
      expect((await toldBefore('search_recipes', ['Vou procurar.'])).before).toBe('');
    });
  });

  it('asked for a composite food, no card of a recipe (DIV-2870)', async () => {
    const recipe: AssistantTool = { ...search, name: 'propose_recipe', change: 'proposal', run: () => Promise.reject(new Error('proposed')) };
    const composite: AssistantTool = { ...search, name: 'create_composite_food', change: 'direct', run: () => Promise.resolve({ state: 'done' }) };
    const model = new ScriptedModel({ ...call('propose_recipe', { name: 'Vitamina' }), deltas: ['Vou montar a receita.'] }, call('create_composite_food', { name: 'Vitamina' }), say('Criei.'));
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [recipe, composite], isComposite: true });
    expect(outcome.state).toBe('complete');
    expect(parts.map(({ text }) => text)).toEqual(['Criei.']);
    expect(JSON.stringify(model.requests[1]?.messages.at(-1))).toContain('Use create_composite_food now');
  });

  it('"sim, registrei" is true of the last answer, and is not asked again (DIV-2871)', async () => {
    expect(await run(new ScriptedModel(say('Sim, registrei a série 1.')), undefined, undefined, undefined, { tools: [search], wantsToKnow: true, isOfLast: true })).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 1 });
  });

  it('asked to change what it created, it is not created again: the model gets the id and the tool that changes it (DIV-2836)', async () => {
    const records: unknown[] = [];
    const tool = (name: string, run: AssistantTool['run']): AssistantTool => ({ name, description: '', inputSchema: {}, change: 'direct', validate: () => [], run });
    const create = tool('create_composite_food', () => Promise.reject(new Error('created again')));
    const update = tool('update_composite_food', () => Promise.resolve({ state: 'done' }));
    const model = new ScriptedModel(call('create_composite_food', { name: 'Vitamina' }), call('update_composite_food', { foodId: 'f1' }), say('Mudei.'));
    const { outcome } = await run(model, undefined, undefined, (event, { reason }) => void records.push([event, reason]), { tools: [create, update], toChange: [{ tool: 'create_composite_food', args: { name: 'Vitamina' }, id: 'f1' }] });
    expect(outcome.state).toBe('complete');
    expect(records[0]).toEqual(['tool.repeated', 'created_before']);
    expect(JSON.stringify(model.requests[1]?.messages.at(-1))).toMatch(/f1.*update_composite_food/);
  });

  it('a change that is not made again is recorded as repeated, and never as a block (DIV-2815)', async () => {
    const records: unknown[] = [];
    const tool: AssistantTool = { name: 'record_progress', description: '', inputSchema: {}, change: 'direct', validate: () => [], run: () => Promise.reject(new Error('made again')) };
    const model = new ScriptedModel(call('record_progress', { value: 82 }), say('Já está registrado.'));
    const { outcome, changed } = await run(model, undefined, undefined, (event, { reason }) => void records.push([event, reason]), { tools: [tool], closed: [{ tool: 'record_progress', args: { value: 82 } }] });
    expect({ state: outcome.state, changed, records }).toEqual({ state: 'complete', changed: false, records: [['tool.repeated', 'made_before']] });
  });

  describe('a set that is not logged again (DIV-2873)', () => {
    const panel: WorkoutContext = { sessionId: 's', revision: 3, workoutName: 'Treino A', exerciseIndex: 0, exerciseCount: 2, exerciseName: 'Afundo com halteres', setIndex: 1, setCount: 8, setDone: false };
    const told = async (workout: WorkoutContext): Promise<string> => {
      const tool: AssistantTool = { name: 'log_workout_set', description: '', inputSchema: {}, change: 'direct', validate: () => [], run: () => Promise.reject(new Error('logged again')) };
      const model = new ScriptedModel(call('log_workout_set', { setIndex: 1, reps: 10, loadKg: 30 }), say('O que você fez?'));
      const toolContext = { caller: CALLER, member: GUILHERME, locale: 'pt-BR' as const, conversationId: 'c', now: new Date('2026-12-08T13:30:00.000Z'), today: '2026-12-08', workout };
      await run(model, undefined, undefined, undefined, { tools: [tool], closed: [{ tool: 'log_workout_set', args: {} }], toolContext });
      return JSON.stringify(model.requests[1]?.messages.at(-1));
    };

    it('the model is told which one is logged and which one is not, and not that it was done', async () => {
      const answer = await told(panel);
      expect(answer).toMatch(/set 1 is the last one logged, and set 2 is not logged/);
      expect(answer).not.toContain('alreadyDone');
    });

    it.each([
      ['the last one is done', { setIndex: 7, setDone: true }],
      ['the app does not say whether the last one is done', { setIndex: 7, setDone: undefined }],
      ['none of this exercise is logged', { setIndex: 0 }],
    ])('nothing is said of the next one when %s', async (_when, over) => {
      const { setDone, ...rest } = { ...panel, ...over };
      expect(await told({ ...rest, ...(setDone === undefined ? {} : { setDone }) })).toContain('alreadyDone');
    });
  });

  it('what was generated until "Parar" counts, even when a piece still arrives after it', async () => {
    const stop = new AbortController();
    const model: LanguageModel = {
      modelId: 'us.scripted',
      async *stream() {
        yield { type: 'text', delta: 'Era uma vez ' };
        stop.abort();
        yield { type: 'text', delta: 'um rei' };
      },
    };
    const result = await run(model, stop.signal);
    expect(result).toMatchObject({ outcome: { state: 'interrupted' }, parts: [{ text: 'Era uma vez ' }] });
    expect(result.usage.input).toBeGreaterThan(0);
    expect(result.usage.output).toBeGreaterThan(0);
  });

  it('text that the filter held back counts, and one more attempt is not made because of it', async () => {
    let calls = 0;
    const model: LanguageModel = {
      modelId: 'us.scripted',
      async *stream() {
        calls += 1;
        throw new ModelError(false, undefined, 200);
      },
    };
    const { outcome, usage, parts } = await run(model);
    expect({ state: outcome.state, parts, calls }).toEqual({ state: 'failed', parts: [], calls: 1 });
    expect(usage.input).toBeGreaterThan(0);
    expect(usage.output).toBe(50);
  });

  it('the tools and the instructions of an answer cut halfway count as what goes to the cache, not against the request (DEC-2532)', async () => {
    const model: LanguageModel = {
      modelId: 'us.scripted',
      async *stream() {
        throw new ModelError(false, undefined, 200);
      },
    };
    const instructions = 'i'.repeat(200_000);
    const { usage } = await run(model, undefined, instructions);
    expect(usage.input).toBeLessThan(1_000);
    expect(usage.cacheWrite).toBeGreaterThanOrEqual(50_000);
  });

  it.each([
    ['says what it found', ['violence:medium', 'hate:low'], 'violence:medium,hate:low'],
    ['does not say what it found', [], ''],
  ])('records which side the content filter stopped when it %s, and no text (RNF-AGENTE-PRIV-002)', async (_name, found, filterFound) => {
    const records: unknown[] = [];
    const model: LanguageModel = {
      modelId: 'us.scripted',
      async *stream() {
        yield { type: 'end', stop: 'filtered', blocks: [], usage: { input: 1, output: 1, cacheRead: 0, cacheWrite: 0 }, filter: { source: 'output', found } };
      },
    };
    const { outcome } = await run(model, undefined, undefined, (event, fields) => records.push([event, fields]));
    expect(outcome).toMatchObject({ state: 'failed', filtered: true });
    expect(records).toContainEqual(['turn.failed', { reason: 'filtered', filter_source: 'output', filter_found: filterFound }]);
  });
});
