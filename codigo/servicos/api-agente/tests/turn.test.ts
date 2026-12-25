import { describe, expect, it } from 'vitest';
import { runTurn } from '../src/application/turn.ts';
import { DEFAULT_OUTPUT_TOKENS, turnLimitsOf } from '../src/domain/limits.ts';
import { DEFAULT_SETTINGS } from '../src/domain/usage-settings.ts';
import type { LanguageModel } from '../src/ports/language-model.ts';
import { GUILHERME } from './helpers.ts';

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
    const caller = { userId: 'guilherme', downstreamToken: () => 'token', timeZone: 'America/Sao_Paulo', platform: 'web' as const, correlationId: 'c', traceparent: 't' };
    const result = await runTurn(
      { model, limits: turnLimitsOf(DEFAULT_SETTINGS, DEFAULT_OUTPUT_TOKENS), emit: () => undefined, log: { record: () => undefined, error: () => undefined }, records: { now: () => new Date(), newId: () => 'a', write: () => Promise.resolve() } },
      {
        messageId: 'm',
        instructions: 'rules',
        context: 'who',
        history: [{ role: 'user', text: 'conta uma história' }],
        tools: [],
        toolContext: { caller, member: GUILHERME, locale: 'pt-BR', conversationId: 'c', now: new Date('2026-12-08T13:30:00.000Z'), today: '2026-12-08' },
        stopped: stop.signal,
      },
    );
    expect(result).toMatchObject({ outcome: { state: 'interrupted' }, parts: [{ text: 'Era uma vez ' }] });
    expect(result.usage.input).toBeGreaterThan(0);
    expect(result.usage.output).toBeGreaterThan(0);
  });
});
