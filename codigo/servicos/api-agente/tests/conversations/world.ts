// The real services, in memory (ADR-0085 §3): the family is created by commands of the identity service, and every
// query of the agent is answered by the published code of the service that owns the data.
import { exampleDirectory, makeHarness as makeNutrition } from '../../../servicos-cqrs/servico-alimentacao/query-side/tests/helpers.ts';
import { recipe, seedRecipes } from '../../../servicos-cqrs/servico-alimentacao/query-side/tests/recipe-helpers.ts';
import { PEOPLE, makeHarness as makeIdentity } from '../../../servicos-cqrs/servico-identidade-familia/query-side/tests/helpers.ts';
import { createToolCatalog } from '../../src/adapters/outbound/tools/contract-tools.ts';
import { HttpMemberContextReader } from '../../src/adapters/outbound/tools/http-member-context-reader.ts';
import { ServiceClient } from '../../src/adapters/outbound/tools/service-client.ts';
import { PRICES, makeChat } from '../chat.ts';
import { NOW } from '../helpers.ts';
import type { ScriptedModel } from '../scripted-model.ts';

export { PEOPLE };

export interface Reached {
  readonly query: string;
  readonly status: number;
}

/** Guilherme (admin), Marina (member) and Lia (dependent with an account) in one family, Casey in another, and the assistant. */
export const makeWorld = async (model: ScriptedModel) => {
  const identity = await makeIdentity();
  const family = await identity.commands.familyWithMembers();
  const other = await identity.commands.ok<{ familyId: string }>(PEOPLE.outsider, 'CreateFamily', { name: 'Outra família' });
  const link = await identity.commands.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId: family.familyId, memberId: family.liaId });
  await identity.commands.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: identity.commands.tokenOf(link.url) });
  await identity.sync();

  const nutrition = await makeNutrition();
  const names = { guilherme: family.guilhermeId, marina: family.marinaId, lia: family.liaId } as Record<string, string>;
  const { members } = exampleDirectory();
  await nutrition.views.putDirectory(
    {
      familyId: family.familyId,
      members: members.flatMap((member) => {
        const memberId = names[member.memberId.replace('M-', '').toLowerCase()];
        return memberId ? [{ ...member, memberId }] : [];
      }),
    },
    undefined,
  );
  await seedRecipes(nutrition.views, recipe({ familyId: family.familyId }));

  /** Every request that reached a service, in order. */
  const reached: Reached[] = [];
  /** Queries and commands that are out of the air. */
  const down = new Set<string>();

  // What the edge does with the token: says to the service who is asking.
  const services = new ServiceClient('https://api.example.com', async (href, init) => {
    const { pathname, search } = new URL(href);
    const { authorization = '', ...headers } = init.headers as Record<string, string>;
    const query = pathname.split('/').at(-1) ?? '';
    if (down.has(query)) {
      reached.push({ query, status: 503 });
      return new Response(null, { status: 503 });
    }
    const isCommand = init.method === 'POST';
    const { app } = !pathname.startsWith('/api/family/') ? nutrition : isCommand ? identity.commands : identity;
    const response = await app.inject({
      url: `${pathname}${search}`,
      ...(isCommand ? { method: 'POST' as const, payload: String(init.body) } : {}),
      headers: { ...headers, 'x-dev-actor': JSON.stringify({ userId: authorization.replace('Bearer token-of-', ''), memberships: {} }) },
    });
    reached.push({ query, status: response.statusCode });
    if (isCommand) await identity.sync();
    return new Response(response.body, { status: response.statusCode });
  });

  let now = NOW.getTime();
  const chat = await makeChat(model, {
    services,
    clock: { now: () => new Date(now) },
    members: new HttpMemberContextReader(services),
    assistant: { model, prices: PRICES, tools: createToolCatalog(services) },
  });

  /** What the model received from its last calls. */
  const lastAnswers = () => {
    const last = model.requests.at(-1)?.messages.at(-1);
    return last?.role === 'tools' ? last.answers : [];
  };
  /** Queries made for the model: not the one that says who is asking. */
  const lookups = () => reached.filter(({ query }) => query !== 'GetMyContext');

  const wait = (ms: number) => {
    now += ms;
  };

  return { ...chat, wait, identity, family, other, reached, down, lookups, lastAnswers };
};
