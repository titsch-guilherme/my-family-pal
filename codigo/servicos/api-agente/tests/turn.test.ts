import { describe, expect, it } from 'vitest';
import { runTurn, type TurnInput } from '../src/application/turn.ts';
import { DEFAULT_OUTPUT_TOKENS, turnLimitsOf } from '../src/domain/limits.ts';
import { DEFAULT_SETTINGS } from '../src/domain/usage-settings.ts';
import { ModelError, type LanguageModel } from '../src/ports/language-model.ts';
import type { AssistantTool } from '../src/ports/tools.ts';
import type { TurnLog } from '../src/ports/turn-log.ts';
import { GUILHERME } from './helpers.ts';
import { ScriptedModel, call, say } from './scripted-model.ts';

const run = (model: LanguageModel, stopped = new AbortController().signal, instructions = 'rules', record: TurnLog['record'] = () => undefined, over: Partial<TurnInput> = {}) => {
  const caller = { userId: 'guilherme', downstreamToken: () => 'token', timeZone: 'America/Sao_Paulo', platform: 'web' as const, correlationId: 'c', traceparent: 't' };
  return runTurn(
    { model, limits: turnLimitsOf(DEFAULT_SETTINGS, DEFAULT_OUTPUT_TOKENS), emit: () => undefined, log: { record, error: () => undefined }, records: { now: () => new Date(), newId: () => 'a', write: () => Promise.resolve() } },
    {
      closed: [],
      messageId: 'm',
      instructions,
      context: 'who',
      history: [{ role: 'user', text: 'conta uma história' }],
      tools: [],
      toolContext: { caller, member: GUILHERME, locale: 'pt-BR', conversationId: 'c', now: new Date('2026-12-08T13:30:00.000Z'), today: '2026-12-08' },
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

    it('a question about what is missing goes straight to the person', async () => {
      expect(await ask(say('Qual é o nome novo?'))).toMatchObject({ outcome: { state: 'complete' }, modelCalls: 1 });
    });
  });

  it('a false "apaguei" does not stand because the model then says that there is nothing new to do', async () => {
    const model = new ScriptedModel(call('search_recipes', {}), say('Apaguei a receita Bolo.'), say('Não encontrei a receita.'));
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [search, remove], toDelete: true });
    expect(outcome.state).toBe('failed');
    expect(parts.map(({ text }) => text)).toEqual(['Apaguei a receita Bolo.']);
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

  it('asked for a composite food, no card of a recipe (DIV-2870)', async () => {
    const recipe: AssistantTool = { ...search, name: 'propose_recipe', change: 'proposal', run: () => Promise.reject(new Error('proposed')) };
    const composite: AssistantTool = { ...search, name: 'create_composite_food', change: 'direct', run: () => Promise.resolve({ state: 'done' }) };
    const model = new ScriptedModel(call('propose_recipe', { name: 'Vitamina' }), call('create_composite_food', { name: 'Vitamina' }), say('Criei.'));
    const { outcome } = await run(model, undefined, undefined, undefined, { tools: [recipe, composite], isComposite: true });
    expect(outcome.state).toBe('complete');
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
