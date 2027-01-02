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

  it('asked to delete, a question in the text becomes the card that asks it (DIV-2837)', async () => {
    const model = new ScriptedModel(call('search_recipes', {}), say('Encontrei. Quer mesmo apagar?'), call('delete_recipe', { recipeId: 'r' }));
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [search, remove], toDelete: true });
    expect(outcome).toMatchObject({ state: 'complete', drafts: [draft] });
    expect(parts.map(({ text }) => text)).toEqual(['Encontrei. Quer mesmo apagar?']);
    // Nothing written before the first tool, for the content filter to stop (PQ-2810).
    expect(model.requests.map(({ mustUse }) => mustUse)).toEqual(['*', undefined, undefined]);
  });

  it('with nothing sure to delete, its question stands, and what it says to the app is not told (DIV-2837)', async () => {
    const model = new ScriptedModel(call('search_recipes', {}), say('Há duas. Confirme qual.'), say('NOTHING NEW'));
    const { outcome, parts } = await run(model, undefined, undefined, undefined, { tools: [search, remove], toDelete: true });
    expect(outcome).toEqual({ state: 'complete' });
    expect(parts.map(({ text }) => text)).toEqual(['Há duas. Confirme qual.']);
  });

  it('what the model thinks in English before a tool is not told, unless the person wrote in English (DIV-2838)', async () => {
    const steps = () => new ScriptedModel({ ...call('search_recipes', {}), deltas: ["I need the recipe's id, so I'll look it up first."] }, say('Encontrei.'));
    const told = async (inEnglish: boolean) => (await run(steps(), undefined, undefined, undefined, { tools: [search], inEnglish })).parts.map(({ text }) => text);
    expect(await told(false)).toEqual(['Encontrei.']);
    expect(await told(true)).toHaveLength(2);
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
