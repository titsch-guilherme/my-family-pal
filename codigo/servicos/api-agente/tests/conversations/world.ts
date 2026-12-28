// The real services, in memory (ADR-0085 §3): the family is created by commands of the identity service, and every
// query of the agent is answered by the published code of the service that owns the data.
import { seedBaseFoods as seedCommandFoods } from '../../../servicos-cqrs/servico-alimentacao/command-side/src/main/local.ts';
import { MEMBERS, makeHarness as makeNutritionCommands } from '../../../servicos-cqrs/servico-alimentacao/command-side/tests/helpers.ts';
import { MemoryBaseCatalog } from '../../../servicos-cqrs/servico-alimentacao/query-side/src/adapters/outbound/memory/memory-read-model.ts';
import { seedBaseFoods } from '../../../servicos-cqrs/servico-alimentacao/query-side/src/main/local.ts';
import { exampleDirectory, makeHarness as makeNutrition } from '../../../servicos-cqrs/servico-alimentacao/query-side/tests/helpers.ts';
import { recipe, seedRecipes } from '../../../servicos-cqrs/servico-alimentacao/query-side/tests/recipe-helpers.ts';
import { PEOPLE, makeHarness as makeIdentity } from '../../../servicos-cqrs/servico-identidade-familia/query-side/tests/helpers.ts';
import { makeHarness as makeHealthCommands } from '../../../servicos-cqrs/servico-saude/command-side/tests/helpers.ts';
import { makeHarness as makeHealth } from '../../../servicos-cqrs/servico-saude/query-side/tests/helpers.ts';
import { HttpMemberContextReader } from '../../src/adapters/outbound/tools/http-member-context-reader.ts';
import { ServiceClient, type Fetch } from '../../src/adapters/outbound/tools/service-client.ts';
import type { FamilyFoodView } from '../../../servicos-cqrs/servico-alimentacao/query-side/src/domain/food-view.ts';
import type { MirroredRecord } from '../../../servicos-cqrs/servico-alimentacao/query-side/src/ports/read-model.ts';
import type { AnyDoc } from '../../../servicos-cqrs/servico-saude/query-side/src/domain/model.ts';
import { makeChat } from '../chat.ts';
import { NOW } from '../helpers.ts';
import type { ScriptedModel } from '../scripted-model.ts';

export { PEOPLE };

/** An item of the base catalog as the load writes it: the name of the USDA, and the translation beside it. */
export const EGG = { foodId: 'usda-171287', name: 'Egg, whole, raw, fresh', names: { 'pt-BR': 'Ovo, inteiro, cru, fresco' }, active: true };
const withEgg = <T extends object>(foods: readonly T[]): T[] => [...foods, { ...(foods[0] as T), ...EGG }];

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

  const nutrition = await makeNutrition([], new MemoryBaseCatalog(withEgg(seedBaseFoods())));
  const names: Readonly<Record<string, string>> = { [MEMBERS.guilherme]: family.guilhermeId, [MEMBERS.marina]: family.marinaId, [MEMBERS.lia]: family.liaId };
  const directory = {
    familyId: family.familyId,
    members: exampleDirectory().members.flatMap((member) => {
      const memberId = names[member.memberId];
      return memberId ? [{ ...member, memberId }] : [];
    }),
  };
  await nutrition.views.putDirectory(directory, undefined);
  const nutritionCommands = await makeNutritionCommands(withEgg(seedCommandFoods()));
  nutritionCommands.directory.families.set(family.familyId, directory);
  const health = await makeHealth();
  await health.read.putDirectory(directory, undefined);
  const healthCommands = await makeHealthCommands();
  healthCommands.directory.families.set(family.familyId, directory);

  /** What the streams and the projectors do: every command is in the next query. */
  const delivered = { nutrition: 0, health: 0 };
  const sync = async () => {
    await identity.sync();
    nutrition.source.records.clear();
    for (const [key, { data, ...record }] of nutritionCommands.store.records) {
      if (record.kind === 'food') nutrition.source.foods.set(`${record.familyId}#${record.id}`, { ...(data as FamilyFoodView), version: record.version });
      else nutrition.source.records.set(key, { ...record, data } as MirroredRecord);
    }
    for (const event of nutritionCommands.store.outbox.slice(delivered.nutrition)) await nutrition.container.project(event);
    delivered.nutrition = nutritionCommands.store.outbox.length;
    health.source.docs.clear();
    for (const [key, doc] of healthCommands.repo.docs) health.source.docs.set(key, doc as AnyDoc);
    for (const event of healthCommands.repo.outbox.slice(delivered.health)) await health.container.project(event);
    delivered.health = healthCommands.repo.outbox.length;
  };
  await seedRecipes(nutrition.views, recipe({ familyId: family.familyId }));

  /** Every request that reached a service, in order. */
  const reached: Reached[] = [];
  /** Queries and commands that are out of the air. */
  const down = new Set<string>();
  /** The ones that are made, and whose answer never arrives. */
  const lost = new Set<string>();
  /** The ones the service says no to. */
  const refusing = new Set<string>();

  const serviceOf = (pathname: string, isCommand: boolean) => {
    if (pathname.startsWith('/api/health/')) return isCommand ? healthCommands : health;
    if (pathname.startsWith('/api/nutrition/')) return isCommand ? nutritionCommands : nutrition;
    return isCommand ? identity.commands : identity;
  };

  // What the edge does with the token: says to the service who is asking.
  const fetcher: Fetch = async (href, init) => {
    const { pathname, search } = new URL(href);
    const { authorization = '', ...headers } = init.headers as Record<string, string>;
    const query = pathname.split('/').at(-1) ?? '';
    if (down.has(query)) {
      reached.push({ query, status: 503 });
      return new Response(null, { status: 503 });
    }
    if (refusing.has(query)) {
      reached.push({ query, status: 422 });
      return new Response(null, { status: 422 });
    }
    const isCommand = init.method === 'POST';
    const { app } = serviceOf(pathname, isCommand);
    const response = await app.inject({
      url: `${pathname}${search}`,
      ...(isCommand ? { method: 'POST' as const, payload: String(init.body) } : {}),
      headers: { ...headers, 'x-dev-actor': JSON.stringify({ userId: authorization.replace('Bearer token-of-', ''), memberships: {} }) },
    });
    reached.push({ query, status: response.statusCode });
    if (isCommand) await sync();
    if (lost.has(query)) return new Response(null, { status: 502 });
    return new Response(response.body, { status: response.statusCode });
  };
  const services = new ServiceClient('https://api.example.com', fetcher);

  /** What someone does on the screens. */
  const onScreen = async <T>(person: { readonly userId: string }, slug: string, name: string, body: object): Promise<T> => {
    const caller = { userId: person.userId, downstreamToken: () => `token-of-${person.userId}`, timeZone: 'America/Sao_Paulo', platform: 'web' as const, correlationId: 'screen', traceparent: '' };
    onScreenKey += 1;
    const answer = await services.send(caller, slug as 'health', name, { body: { familyId: family.familyId, ...body }, conversationId: 'none', idempotencyKey: `on-screen-${String(onScreenKey).padStart(8, '0')}` });
    if (answer.state !== 'ok') throw new Error(`${name}: ${JSON.stringify(answer)}`);
    return (answer.body as { result: T }).result;
  };
  let onScreenKey = 0;

  /** What Guilherme reads on the screens. */
  const onScreenQuery = async (slug: 'health', name: string, params: Readonly<Record<string, string>>): Promise<unknown> => {
    const caller = { userId: PEOPLE.guilherme.userId, downstreamToken: () => `token-of-${PEOPLE.guilherme.userId}`, timeZone: 'America/Sao_Paulo', platform: 'web' as const, correlationId: 'screen', traceparent: '' };
    const answer = await services.ask(caller, slug, name, { params: { familyId: family.familyId, ...params }, conversationId: 'none' });
    if (answer.state !== 'ok') throw new Error(`${name}: ${JSON.stringify(answer)}`);
    return answer.body;
  };

  let now = NOW.getTime();
  healthCommands.clock.current = new Date(now);
  const chat = await makeChat(model, {
    services,
    clock: { now: () => new Date(now) },
    members: new HttpMemberContextReader(services),
  });

  /** What the model received from its last calls. */
  const lastAnswers = () => {
    const last = model.requests.at(-1)?.messages.at(-1);
    return last?.role === 'tools' ? last.answers : [];
  };
  /** Queries made for the model: not the ones that say who is asking, and in which units. */
  const lookups = () => reached.filter(({ query }) => query !== 'GetMyContext' && query !== 'GetMyPreferences');

  const wait = (ms: number) => {
    now += ms;
    healthCommands.clock.current = new Date(now);
  };

  return { ...chat, wait, fetcher, identity, family, other, reached, down, lost, refusing, lookups, lastAnswers, onScreen, onScreenQuery, health, healthCommands, nutritionCommands };
};
