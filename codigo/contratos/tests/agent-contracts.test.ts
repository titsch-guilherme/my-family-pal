// Contract tests of the api-agente schemas (codigo/contratos/agent), with Ajv 2020 as the services use it.
// Each case is a rule the schema itself must enforce, found in the code review cr01 (AST-007 to AST-010).
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import RateAssistantMessage from '../agent/commands/RateAssistantMessage.v1.json' with { type: 'json' };
import SendMessage from '../agent/commands/SendMessage.v1.json' with { type: 'json' };
import GetConversation from '../agent/queries/GetConversation.v1.json' with { type: 'json' };
import MessageStreamEvent from '../agent/stream/MessageStreamEvent.v1.json' with { type: 'json' };

const ajv = new Ajv2020({ strict: false, allErrors: true });
(addFormats as unknown as (a: Ajv2020) => void)(ajv);

type Schema = Record<string, unknown>;

/** The alternative of a `oneOf` (anywhere in the schema) whose `properties.type.const` is `type`. */
function part(schema: unknown, type: string): Schema {
  const found: Schema[] = [];
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    const n = node as Schema;
    const t = (n.properties as Schema | undefined)?.type as Schema | undefined;
    if (t?.const === type) found.push(n);
    Object.values(n).forEach(walk);
  };
  walk(schema);
  expect(found, `${type} part`).toHaveLength(1);
  return found[0]!;
}

const valid = (schema: object, value: unknown) => ajv.validate(schema, value);

const ULID = '01JFZ8Q8Y0V5K2N3P4R5S6T7U8';
const EXPIRES = '2026-12-14T12:05:00Z';

const confirmation = (lines: number, extra: Schema = {}) => ({
  type: 'confirmation',
  pendingActionId: ULID,
  level: 'simple',
  titleKey: 'assistente.confirmacao.lote.titulo',
  details: Array.from({ length: lines }, (_, i) => ({ labelKey: 'assistente.confirmacao.item', value: `Treino ${i + 1}` })),
  confirmLabelKey: 'assistente.confirmar',
  actor: 'Guilherme',
  state: 'pending',
  expiresAt: EXPIRES,
  ...extra,
});

const proposal = (extra: Schema = {}) => ({
  type: 'proposal',
  pendingActionId: ULID,
  kind: 'workout_plan',
  title: 'Plano de 3 dias',
  items: [],
  saveEnabled: true,
  state: 'pending',
  expiresAt: EXPIRES,
  ...extra,
});

describe.each([
  ['MessageStreamEvent', MessageStreamEvent],
  ['GetConversation', GetConversation],
])('%s parts', (_name, schema) => {
  const confirmationPart = part(schema, 'confirmation');
  const proposalPart = part(schema, 'proposal');

  it('(RF-IA-LIMITES-011, RN-IA-LIMITES-013) a confirmation card lists a batch of 20 changes, one per line, and no more', () => {
    expect(valid(confirmationPart, confirmation(20))).toBe(true);
    expect(valid(confirmationPart, confirmation(21))).toBe(false);
  });

  it('(RF-IA-LIMITES-005, RN-IA-LIMITES-007) a pending confirmation carries its expiry; a closed one may not', () => {
    const { expiresAt: _drop, ...withoutExpiry } = confirmation(1);
    expect(valid(confirmationPart, withoutExpiry)).toBe(false);
    expect(valid(confirmationPart, { ...withoutExpiry, state: 'confirmed' })).toBe(true);
  });

  it('(IA-P-19) a pending proposal carries its expiry; a saved one may not', () => {
    const { expiresAt: _drop, ...withoutExpiry } = proposal();
    expect(valid(proposalPart, proposal())).toBe(true);
    expect(valid(proposalPart, withoutExpiry)).toBe(false);
    expect(valid(proposalPart, { ...withoutExpiry, state: 'saved' })).toBe(true);
  });
});

describe('SendMessage', () => {
  const base = { clientMessageId: ULID, locale: 'pt-BR' };

  it('(RF-IA-CONVERSA-002, RN-IA-CONVERSA-015) refuses a request with no input', () => {
    expect(valid(SendMessage, base)).toBe(false);
  });

  it.each([
    ['text', { text: 'O que tem para o jantar?' }],
    ['attachmentId', { attachmentId: ULID }],
    ['choice', { choice: { choiceId: ULID, optionId: ULID } }],
    ['suggestionId', { suggestionId: ULID }],
  ])('accepts a request with only %s', (_input, extra) => {
    expect(valid(SendMessage, { ...base, ...extra }), JSON.stringify(ajv.errors)).toBe(true);
  });
});

describe('RateAssistantMessage (RF-IA-CONVERSA-017, IA-P-20)', () => {
  const base = { conversationId: ULID, messageId: ULID };

  it('accepts reason and sharing the conversation with not_helped', () => {
    expect(valid(RateAssistantMessage, { ...base, rating: 'not_helped', reason: 'wrong_information', shareConversation: true })).toBe(true);
  });

  it('accepts a plain helped rating and the removal of the rating', () => {
    expect(valid(RateAssistantMessage, { ...base, rating: 'helped' })).toBe(true);
    expect(valid(RateAssistantMessage, base)).toBe(true);
    expect(valid(RateAssistantMessage, { ...base, rating: 'helped', shareConversation: false })).toBe(true);
  });

  it('refuses sharing the conversation or a reason without not_helped', () => {
    expect(valid(RateAssistantMessage, { ...base, rating: 'helped', shareConversation: true })).toBe(false);
    expect(valid(RateAssistantMessage, { ...base, shareConversation: true })).toBe(false);
    expect(valid(RateAssistantMessage, { ...base, rating: 'helped', reason: 'other' })).toBe(false);
  });
});

// The sample data of module 04 (prototypes and screenshots) must follow the full schema, not only the subset the
// `pronto` validator reads (it skips `if`/`then`): a pending card without expiry in the samples was found this way.
describe('sample data of module 04 (01-requisitos-funcionais/_artefatos/dados-de-exemplo)', async () => {
  const fs = await import('node:fs');
  const url = new URL('../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json', import.meta.url);
  const samples = JSON.parse(fs.readFileSync(url, 'utf8')) as { respostas: Record<string, { caso: string; result: unknown }[]> };
  const cases = Object.entries(samples.respostas).flatMap(([query, list]) => list.map((c) => [query, c.caso, c.result] as const));

  it.each(cases)('%s %s follows the contract', (query, _caso, result) => {
    const schema = JSON.parse(fs.readFileSync(new URL(`../agent/queries/${query}.v1.json`, import.meta.url), 'utf8')) as Schema;
    const resultSchema = (schema.properties as Schema).result as object;
    expect(ajv.validate(resultSchema, result), JSON.stringify(ajv.errors)).toBe(true);
  });
});
