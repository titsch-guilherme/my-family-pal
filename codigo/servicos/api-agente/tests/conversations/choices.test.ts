import { describe, expect, it } from 'vitest';
import type { ChoiceOption } from '../../src/domain/choice.ts';
import { cardOf, conversationOf, textOf } from '../chat.ts';
import { contractErrors, streamErrors } from '../contract.ts';
import { ScriptedModel, call, say, type Reply } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;

const asks = (options: ReadonlyArray<{ id: string; label: string }>, of = 'items'): Reply => ({ deltas: ['Qual deles?'], calls: [['ask_to_choose', { of, options }]] });
const YOGURTS = [
  { id: 'food-1', label: 'Iogurte natural integral' },
  { id: 'food-2', label: 'Iogurte grego' },
];

describe('questions with buttons', () => {
  it('[RF-IA-CONVERSA-004] C03 Escolha por botão', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId, liaId } = world.family;
    world.model.add(asks([{ id: guilhermeId, label: 'o primeiro' }, { id: liaId, label: 'a segunda' }], 'members'));
    const { events } = await world.send('mostra os treinos', guilherme);
    expect(textOf(events)).toBe('Qual deles?');
    const question = cardOf(events) as unknown as { choiceId: string; options: ChoiceOption[] };
    // The name and the role are of the service, whatever the model wrote.
    expect(question).toMatchObject({ type: 'choice', options: [{ optionId: guilhermeId, label: 'Guilherme Silva · Administrador' }, { optionId: liaId, label: 'Lia · Dependente' }] });
    expect(events.flatMap(streamErrors)).toEqual([]);
    expect(events.at(-1)).toMatchObject({ type: 'message.completed', state: 'complete' });

    world.model.add(say('Lia não tem treinos.'));
    const conversationId = conversationOf(events);
    const choice = { choiceId: question.choiceId, optionId: liaId };
    expect(textOf((await world.send({ conversationId, choice }, guilherme)).events)).toBe('Lia não tem treinos.');
    // The model goes on with the member of the button.
    const before = world.model.requests.at(-1)?.messages.find(({ role }) => role === 'assistant') as unknown as { blocks: Array<{ text: string }> };
    expect(before.blocks[0]?.text).toContain(`"chosenId":"${liaId}"`);
    expect(world.model.requests.at(-1)?.messages.at(-1)).toEqual({ role: 'user', text: 'Lia · Dependente' });

    const saved = await world.read(conversationId, guilherme);
    expect(saved.messages[1].parts[1]).toMatchObject({ type: 'choice', selectedOptionId: liaId });
    expect(saved.messages[2].parts).toEqual([{ type: 'text', text: 'Lia · Dependente' }]);
    expect(contractErrors('GetConversation', saved)).toEqual([]);
    expect(await world.send({ conversationId, choice }, guilherme)).toMatchObject({ status: 409, problem: { code: 'choice-not-open' } });
  });

  it('asked again after a failure, the touch still answers its question', async () => {
    const world = await makeWorld(new ScriptedModel(asks(YOGURTS), { stop: 'invalid' }, say('Quantos gramas?')));
    const { events } = await world.send('comi um iogurte', guilherme);
    const conversationId = conversationOf(events);
    const { choiceId } = cardOf(events) as unknown as { choiceId: string };
    expect((await world.send({ conversationId, choice: { choiceId, optionId: 'food-2' } }, guilherme)).events.at(-1)).toMatchObject({ type: 'message.failed' });
    // "Tentar de novo" sends what the button said, and takes the place of the attempt that failed.
    expect(textOf((await world.send({ conversationId, text: 'Iogurte grego' }, guilherme)).events)).toBe('Quantos gramas?');
    const { messages } = await world.read(conversationId, guilherme);
    expect(messages).toHaveLength(4);
    expect(messages[1].parts[1]).toMatchObject({ type: 'choice', selectedOptionId: 'food-2' });
  });

  it('refuses a button that is not of the question, or of no conversation', async () => {
    const world = await makeWorld(new ScriptedModel(asks(YOGURTS)));
    const { events } = await world.send('comi um iogurte', guilherme);
    const { choiceId } = cardOf(events) as unknown as { choiceId: string };
    const conversationId = conversationOf(events);
    expect((await world.send({ conversationId, choice: { choiceId, optionId: 'food-3' } }, guilherme)).status).toBe(409);
    expect((await world.send({ choice: { choiceId, optionId: 'food-1' } }, guilherme)).status).toBe(400);
    expect((await world.send({ conversationId, choice: { choiceId, optionId: 'food-1' } }, PEOPLE.marina.userId)).status).toBe(409);
  });

  it('writing something else leaves the question behind', async () => {
    const world = await makeWorld(new ScriptedModel(asks(YOGURTS), say('Certo.')));
    const { events } = await world.send('comi um iogurte', guilherme);
    const conversationId = conversationOf(events);
    const { choiceId } = cardOf(events) as unknown as { choiceId: string };
    await world.send({ conversationId, text: 'deixa pra lá' }, guilherme);
    expect((await world.send({ conversationId, choice: { choiceId, optionId: 'food-1' } }, guilherme)).status).toBe(409);
    expect((await world.read(conversationId, guilherme)).messages[1].parts[1]).not.toHaveProperty('selectedOptionId');
  });

  it('shows no buttons without a question, with the same label twice, or of someone who is not in the family', async () => {
    const world = await makeWorld(new ScriptedModel(call('ask_to_choose', { of: 'items', options: YOGURTS }), say('Qual iogurte?')));
    const silent = await world.send('comi um iogurte', guilherme);
    expect(silent.events.some(({ type }) => type === 'part.added')).toBe(false);
    expect(world.lastAnswers()[0]?.content).toContain('write the question');

    world.model.add(asks([{ id: 'a', label: 'Iogurte' }, { id: 'b', label: 'Iogurte' }]), say('Qual marca?'));
    const same = await world.send('comi um iogurte', guilherme);
    expect(same.events.some(({ type }) => type === 'part.added')).toBe(false);

    world.model.add(asks([{ id: 'nobody', label: 'Pedro' }, { id: world.family.liaId, label: 'Lia' }], 'members'), say('Não achei.'));
    const stranger = await world.send('treinos do Pedro', guilherme);
    expect(stranger.events.some(({ type }) => type === 'part.added')).toBe(false);
  });
});
