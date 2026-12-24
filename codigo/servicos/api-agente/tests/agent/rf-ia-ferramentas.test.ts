import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TOOL_DEFINITIONS } from '../../src/adapters/outbound/tools/catalog.generated.ts';
import type { MemberContext } from '../../src/ports/member-context.ts';
import { conversationOf, makeChat } from '../chat.ts';
import { GUILHERME } from '../helpers.ts';
import { ScriptedModel, say } from '../scripted-model.ts';

const MARINA: MemberContext = { ...GUILHERME, memberId: 'marina', displayName: 'Marina', role: 'member' };
const LIA: MemberContext = { ...GUILHERME, memberId: 'lia', displayName: 'Lia', role: 'dependent' };
const CONTRACTS = new URL('../../../../contratos/', import.meta.url);

const setup = async (first: MemberContext) => {
  const person = { current: first };
  const model = new ScriptedModel(say('Oi!'), say('Oi de novo!'));
  const chat = await makeChat(model, { members: { read: () => Promise.resolve(person.current) } });
  return { ...chat, person, offered: () => model.requests.at(-1)?.tools.map(({ name }) => name) ?? [] };
};

describe('RF-IA-FERRAMENTAS-003 Ferramentas espelham commands e queries', () => {
  it('[RF-IA-FERRAMENTAS-003] C01 Sem atalho de dados', () => {
    const published = (service: string, folder: string) =>
      readdirSync(new URL(`${service}/${folder}/`, CONTRACTS)).map((file) => (JSON.parse(readFileSync(new URL(`${service}/${folder}/${file}`, CONTRACTS), 'utf8')) as { title: string }).title);
    for (const { name, service, kind, operation } of TOOL_DEFINITIONS) {
      expect(published(service, kind === 'query' ? 'queries' : 'commands'), name).toContain(operation);
    }
  });
});

describe('RF-IA-FERRAMENTAS-004 Ferramentas visíveis conforme o papel do usuário', () => {
  it('[RF-IA-FERRAMENTAS-004] C02 Dependente com conta', async () => {
    const chat = await setup(LIA);
    await chat.send('oi');
    const offered = chat.offered();
    expect(offered).toEqual(expect.arrayContaining(['record_progress', 'create_goal', 'log_planned_meal', 'list_family_members']));
    for (const name of ['remove_member', 'rename_family', 'promote_member_to_admin', 'add_dependent_member', 'delete_progress_entry', 'approve_weekly_menu', 'create_food', 'delete_goal']) {
      expect(offered, name).not.toContain(name);
    }
  });

  it('[RF-IA-FERRAMENTAS-004] C03 Mudança de papel durante a conversa', async () => {
    const chat = await setup(MARINA);
    const { events } = await chat.send('oi');
    expect(chat.offered()).not.toContain('rename_family');
    chat.person.current = { ...MARINA, role: 'admin' };
    await chat.send({ text: 'e agora?', conversationId: conversationOf(events) });
    expect(chat.offered()).toContain('rename_family');
  });
});
