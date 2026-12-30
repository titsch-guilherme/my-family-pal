import { describe, expect, it } from 'vitest';
import { runTurn } from '../src/application/turn.ts';
import { DEFAULT_OUTPUT_TOKENS, turnLimitsOf } from '../src/domain/limits.ts';
import { DEFAULT_SETTINGS } from '../src/domain/usage-settings.ts';
import { ModelError, type LanguageModel } from '../src/ports/language-model.ts';
import { GUILHERME } from './helpers.ts';

const run = (model: LanguageModel, stopped = new AbortController().signal) => {
  const caller = { userId: 'guilherme', downstreamToken: () => 'token', timeZone: 'America/Sao_Paulo', platform: 'web' as const, correlationId: 'c', traceparent: 't' };
  return runTurn(
    { model, limits: turnLimitsOf(DEFAULT_SETTINGS, DEFAULT_OUTPUT_TOKENS), emit: () => undefined, log: { record: () => undefined, error: () => undefined }, records: { now: () => new Date(), newId: () => 'a', write: () => Promise.resolve() } },
    {
      messageId: 'm',
      instructions: 'rules',
      context: 'who',
      history: [{ role: 'user', text: 'conta uma história' }],
      tools: [],
      toolContext: { caller, member: GUILHERME, locale: 'pt-BR', conversationId: 'c', now: new Date('2026-12-08T13:30:00.000Z'), today: '2026-12-08' },
      stopped,
    },
  );
};

describe('runTurn', () => {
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
});
