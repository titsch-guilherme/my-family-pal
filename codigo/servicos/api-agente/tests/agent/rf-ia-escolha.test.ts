import { describe, expect, it } from 'vitest';
import { openOption, withChosen } from '../../src/domain/choice.ts';
import { cardOf, makeChat } from '../chat.ts';
import { message } from '../helpers.ts';
import { ScriptedModel, say } from '../scripted-model.ts';

const member = (memberId: string, displayName: string, role: string | null) => ({ memberId, displayName, kind: role ? 'adult' : 'dependent', role, status: 'active' });
const FAMILY = [member('pedro-1', 'Pedro', 'member'), member('pedro-2', 'Pedro', null)];

describe('RF-IA-CONVERSA-004 Referência a membros por nome e desambiguação', () => {
  it('[RF-IA-CONVERSA-004] C03 Escolha por botão', async () => {
    const model = new ScriptedModel({ deltas: ['Qual Pedro?'], calls: [['ask_to_choose', { of: 'members', options: FAMILY.map(({ memberId, displayName }) => ({ id: memberId, label: displayName })) }]] });
    const chat = await makeChat(model, { service: ({ query }) => Response.json(query === 'ListFamilyMembers' ? { items: FAMILY } : {}) });
    const question = cardOf((await chat.send('os treinos do Pedro')).events);
    // The role is what tells the two of them apart.
    expect(question).toMatchObject({ type: 'choice', options: [{ optionId: 'pedro-1', label: 'Pedro · Membro' }, { optionId: 'pedro-2', label: 'Pedro · Dependente' }] });

    const touch = { choiceId: String(question.choiceId), optionId: 'pedro-2' };
    const asked = message('m2', [{ type: 'text', text: 'Qual Pedro?' }, question]);
    expect(openOption([asked], touch)).toEqual({ optionId: 'pedro-2', label: 'Pedro · Dependente' });
    expect(openOption([asked], { ...touch, optionId: 'lia' })).toBeUndefined();

    const answered = { ...message('m3', [{ type: 'text', text: 'Pedro · Dependente' }], 'user'), choice: touch };
    expect(openOption([asked, answered], touch)).toBeUndefined();
    expect(withChosen([asked, answered])[0]?.parts[1]).toMatchObject({ type: 'choice', selectedOptionId: 'pedro-2' });
  });

  it('cuts a label that does not fit in the button, unless two of them would look the same', async () => {
    const long = `Queijo branco ${'muito curado '.repeat(8)}`.trim();
    const asked = async (...labels: string[]) => {
      const calls = [['ask_to_choose', { of: 'items', options: labels.map((label, index) => ({ id: `food-${index}`, label })) }]] as const;
      const chat = await makeChat(new ScriptedModel({ deltas: ['Qual queijo?'], calls }, say('Qual?')));
      return cardOf((await chat.send('comi queijo')).events);
    };
    const { options } = (await asked(long, 'Queijo prato')) as unknown as { options: ReadonlyArray<{ label: string }> };
    expect(options.map(({ label }) => label)).toEqual([expect.stringMatching(/^Queijo branco .{40,}…$/), 'Queijo prato']);
    expect(options[0]?.label.length).toBeLessThanOrEqual(80);
    await expect(asked(`${long} um`, `${long} dois`)).rejects.toThrow('No card');
  });
});
