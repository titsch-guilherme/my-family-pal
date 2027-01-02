import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OUTPUT, generate } from '../../scripts/generate-tools.ts';
import { TOOL_DEFINITIONS } from '../../src/adapters/outbound/tools/catalog.generated.ts';
import { createToolCatalog } from '../../src/adapters/outbound/tools/contract-tools.ts';
import { ServiceClient } from '../../src/adapters/outbound/tools/service-client.ts';
import { suggestionsFor } from '../../src/domain/suggestions.ts';
import type { MemberContext } from '../../src/ports/member-context.ts';
import type { ToolContext } from '../../src/ports/tools.ts';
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

interface Contract {
  readonly title: string;
  readonly 'x-assistant'?: { readonly exposed: boolean; readonly tool?: string; readonly confirmation?: string; readonly description?: string };
  readonly 'x-contract': { readonly status?: string; readonly authorization: string; readonly requirements: readonly string[] };
}

/** The tools of the agent itself: the first two only show buttons, and the last one is its own published query (RN-IA-FERRAMENTAS-003). */
const OWN = ['ask_to_choose', 'pick_photo', 'list_my_assistant_actions'];
const SERVICES = [...new Set(TOOL_DEFINITIONS.map(({ service }) => service))];
/** What the services of the family publish for the assistant. */
const exposed = SERVICES.flatMap((service) =>
  ['queries', 'commands'].flatMap((folder) =>
    readdirSync(new URL(`${service}/${folder}/`, CONTRACTS)).map((file) => JSON.parse(readFileSync(new URL(`${service}/${folder}/${file}`, CONTRACTS), 'utf8')) as Contract),
  ),
).filter((contract) => contract['x-assistant']?.exposed && contract['x-contract'].status !== 'proposed');
const catalog = createToolCatalog(new ServiceClient('https://api.example.com'), () => Promise.resolve({ items: [] }));

describe('the catalog of tools', () => {
  it('[RF-IA-FERRAMENTAS-001] C01 Funcionalidade nova sem ferramenta', () => {
    const covered = new Set(TOOL_DEFINITIONS.map(({ operation }) => operation));
    expect(exposed.map(({ title }) => title).filter((title) => !covered.has(title))).toEqual([]);
  });

  it('[RF-IA-FERRAMENTAS-002] C01 Ficha completa', () => {
    for (const contract of exposed) {
      const { tool = '', confirmation, description } = contract['x-assistant'] ?? { exposed: false };
      for (const name of tool.split(' | ')) expect(name, contract.title).toMatch(/^[a-z]+(_[a-z]+)+$/);
      expect(['none', 'simple', 'reinforced', 'conditional'], contract.title).toContain(confirmation);
      expect(description, contract.title).toBeTruthy();
      expect(contract['x-contract'].authorization, contract.title).toBeTruthy();
      expect(contract['x-contract'].requirements.length, contract.title).toBeGreaterThan(0);
    }
    const offered = catalog.offeredTo('admin', true);
    expect(new Set(offered.map(({ name }) => name)).size).toBe(offered.length);
    for (const { name, description } of offered) {
      expect(name).toMatch(/^[a-z]+(_[a-z]+)+$/);
      expect(description, name).toBeTruthy();
    }
  });

  it('[RF-IA-FERRAMENTAS-002] C02 Ficha vem do contrato', () => {
    const contracts = new Map(exposed.map((contract) => [contract.title, contract]));
    for (const { name, kind, operation, confirmation = 'none' } of TOOL_DEFINITIONS) {
      if (kind === 'proposal') continue;
      const card = contracts.get(operation)?.['x-assistant'];
      expect(card?.tool?.split(' | '), name).toContain(name);
      expect(confirmation, name).toBe(card?.confirmation);
    }
    // With the description: written by the script, never by hand.
    expect(readFileSync(OUTPUT, 'utf8')).toBe(generate());
  });

  it('[RF-IA-FERRAMENTAS-003] C01 Sem atalho de dados', () => {
    const published = (service: string, folder: string) =>
      readdirSync(new URL(`${service}/${folder}/`, CONTRACTS)).map((file) => (JSON.parse(readFileSync(new URL(`${service}/${folder}/${file}`, CONTRACTS), 'utf8')) as { title: string }).title);
    for (const { name, service, kind, operation } of TOOL_DEFINITIONS) {
      expect(published(service, kind === 'query' ? 'queries' : 'commands'), name).toContain(operation);
    }
    const generated = new Set(TOOL_DEFINITIONS.map(({ name }) => name));
    expect(catalog.offeredTo('admin', true).map(({ name }) => name).filter((name) => !generated.has(name)).toSorted()).toEqual(OWN.toSorted());
    expect(published('agent', 'queries')).toContain('ListMyAssistantActions');
  });

  it('[RF-IA-FERRAMENTAS-003] C02 Ferramenta de proposta não grava', () => {
    const proposals = TOOL_DEFINITIONS.filter(({ kind }) => kind === 'proposal');
    expect(proposals.map(({ name }) => name)).toEqual(['propose_meal_log', 'propose_recipe', 'propose_workout_plan']);
    for (const { name } of proposals) expect(catalog.offeredTo('admin').find((tool) => tool.name === name), name).toMatchObject({ change: 'proposal' });
    // No way to make it by itself: only the touch sends the commands.
    for (const { name } of proposals) expect(catalog.offeredTo('admin').find((tool) => tool.name === name)?.prepare, name).toBeUndefined();
  });
});

describe('the actions of the assistant, when they cannot be read', () => {
  it('fail like any other tool, without ending the request in the middle of a change', async () => {
    const tool = createToolCatalog(new ServiceClient('https://api.example.com'), () => Promise.reject(new Error('out of the air')))
      .offeredTo('member')
      .find(({ name }) => name === 'list_my_assistant_actions');
    expect(await tool?.run({ caller: { timeZone: 'America/Sao_Paulo' } } as ToolContext, {})).toEqual({ state: 'failed' });
  });
});

describe('the tools of each role (RN-IA-FERRAMENTAS-004)', () => {
  it('[RF-IA-FERRAMENTAS-004] C01 Membro não vê ferramentas de administrador', async () => {
    const chat = await setup(MARINA);
    await chat.send('oi');
    const offered = chat.offered();
    for (const name of ['create_invite', 'rename_family', 'promote_member_to_admin', 'revoke_admin_role']) expect(offered, name).not.toContain(name);
    expect(offered).toEqual(expect.arrayContaining(['add_dependent_member', 'remove_member', 'cancel_invite']));
  });

  it('[RF-IA-FERRAMENTAS-004] C02 Dependente com conta', async () => {
    const chat = await setup(LIA);
    await chat.send('oi');
    const offered = chat.offered();
    expect(offered).toEqual(expect.arrayContaining(['record_progress', 'create_goal', 'log_planned_meal', 'list_family_members', 'list_my_assistant_actions']));
    for (const name of ['remove_member', 'rename_family', 'promote_member_to_admin', 'add_dependent_member', 'delete_progress_entry', 'approve_weekly_menu', 'create_food', 'delete_goal', 'delete_custom_exercise', 'set_training_defaults']) {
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

  it('[RF-IDF-MEMBRO-010] C01 Interface esconde ações não permitidas: what the chat suggests and what the model can use', async () => {
    expect(suggestionsFor('admin')).toContain('invite');
    for (const [person, hidden] of [[MARINA, ['rename_family', 'create_invite']], [LIA, ['rename_family', 'create_invite', 'remove_member', 'add_dependent_member']]] as const) {
      expect(suggestionsFor(person.role)).not.toContain('invite');
      const chat = await setup(person);
      await chat.send('oi');
      for (const name of hidden) expect(chat.offered(), `${person.role} ${name}`).not.toContain(name);
    }
  });

  // In dev, a member who asked to rename the family was told that there is no tool, and sent to a screen that does not offer it (DIV-2879).
  it('[RF-IDF-MEMBRO-010] C03 Mesma regra no assistente: the model knows what only an administrator does, and is not given the tool', async () => {
    const chat = await setup(MARINA);
    await chat.send('Mude o nome da nossa família para Aurora Teste');
    expect(chat.offered()).not.toContain('rename_family');
    const told = chat.model.requests.at(-1)?.context;
    expect(told).toContain('say that only an administrator of the family can');
    expect(told).toContain('never send the person to a screen for it');
    // Every tool kept from a member has its words there.
    const words: Readonly<Record<string, string>> = { create_invite: 'invite an adult', rename_family: 'may rename it', promote_member_to_admin: 'make someone an administrator', revoke_admin_role: 'take that away' };
    for (const { name } of TOOL_DEFINITIONS.filter(({ adminsOnly }) => adminsOnly)) expect(told, name).toContain(words[name] ?? `words for ${name}`);
  });

  it.each([
    ['a dependent', LIA, 'say that only an adult of the family can'],
    ['an administrator', GUILHERME, undefined],
  ])('what %s may not do', async (_, person, rule) => {
    const chat = await setup(person);
    await chat.send('Mude o nome da nossa família para Aurora Teste');
    const told = chat.model.requests.at(-1)?.context ?? '';
    if (rule) for (const words of [rule, 'turn a dependent into an adult', 'the data of someone else']) expect(told).toContain(words);
    else expect(told).not.toContain('When the person asks for one of these, do not do it');
  });

  it('what each role may do is told too, and its tools are there, so that no more than the matrix is refused (RN-IDF-MEMBRO-012)', async () => {
    const member = await setup(MARINA);
    await member.send('Mude o nome do Theo para Theo Luis');
    expect(member.model.requests.at(-1)?.context).toContain('change their own name or the name of a dependent, add or remove a dependent');
    // What they may do comes after "one of these", which is only what they may not.
    expect(member.model.requests.at(-1)?.context).toMatch(/do not do it: say that only an administrator[^]+All the rest they do as an administrator does/);
    for (const name of ['update_member_name', 'add_dependent_member', 'remove_member', 'set_member_macro_targets']) expect(member.offered()).toContain(name);
    const dependent = await setup(LIA);
    await dependent.send('registra meu peso');
    expect(dependent.model.requests.at(-1)?.context).toContain('Of their own, they log their progress and change their goals, workouts and diary');
    expect(dependent.model.requests.at(-1)?.context).toMatch(/do not do it: say that only an adult[^]+Of their own, they log/);
    for (const name of ['create_goal', 'record_progress', 'update_diary_entry', 'update_workout']) expect(dependent.offered()).toContain(name);
  });

  it('a role that changes during the conversation changes what the model knows', async () => {
    const chat = await setup(MARINA);
    const { events } = await chat.send('oi');
    chat.person.current = { ...MARINA, role: 'admin' };
    await chat.send({ text: 'e agora?', conversationId: conversationOf(events) });
    expect(chat.model.requests.at(-1)?.context).not.toContain('is not an administrator');
  });
});
